"""Orders router — save to MongoDB, ping owner on WhatsApp via CallMeBot."""
from __future__ import annotations
import random
from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from models import OrderCreate, OrderPublic, AddressSnapshot
from auth import get_current_user_optional, require_admin
from callmebot import send_whatsapp

router = APIRouter(prefix="/orders", tags=["orders"])


def get_db(request: Request) -> AsyncIOMotorDatabase:
    return request.app.state.db


def _format_bdt(n: float) -> str:
    return f"{int(round(n)):,}"


def _generate_order_id() -> str:
    now = datetime.now(timezone.utc)
    return f"TKM-{now:%Y%m%d}-{random.randint(1000, 9999)}"


def _build_owner_message(order: dict) -> str:
    lines = "\n".join(
        f"{idx + 1}. {i['name']} × {i['qty']} = ৳{_format_bdt(i['qty'] * i['price'])}"
        for idx, i in enumerate(order["items"])
    )
    area_label = (
        "Inside Dhaka" if order["area"] == "dhaka" else f"Outside Dhaka · {order['district']}"
    )
    note = f"Note: {order['note']}\n" if order.get("note") else ""
    return (
        f"🛒 *New Order — Tahiya KidoMart*\n"
        f"Order ID: {order['order_id']}\n"
        f"Placed: {order['placed_at']}\n\n"
        f"*Customer*\n"
        f"Name: {order['customer_name']}\n"
        f"Phone: {order['customer_phone']}\n"
        f"Address: {order['address']}"
        f"{', ' + order['district'] if order['area'] == 'outside' else ''}\n"
        f"{note}"
        f"\n*Items*\n{lines}\n\n"
        f"Subtotal: ৳{_format_bdt(order['subtotal'])}\n"
        f"Delivery ({area_label}): ৳{_format_bdt(order['delivery'])}\n"
        f"*Total (Cash on Delivery): ৳{_format_bdt(order['total'])}*"
    )


def _to_public(doc: dict) -> OrderPublic:
    return OrderPublic(
        order_id=doc["order_id"],
        customer_name=doc["customer_name"],
        customer_phone=doc["customer_phone"],
        address=doc["address"],
        district=doc["district"],
        area=doc["area"],
        note=doc.get("note"),
        items=doc["items"],
        subtotal=doc["subtotal"],
        delivery=doc["delivery"],
        total=doc["total"],
        payment_method=doc.get("payment_method", "COD"),
        status=doc.get("status", "pending"),
        created_at=datetime.fromisoformat(doc["created_at"]) if isinstance(doc.get("created_at"), str) else datetime.now(timezone.utc),
        placed_at=doc["placed_at"],
    )


@router.post("", response_model=OrderPublic, status_code=201)
async def create_order(
    body: OrderCreate,
    background_tasks: BackgroundTasks,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    # Basic server-side validation
    calc_subtotal = round(sum(i.price * i.qty for i in body.items), 2)
    if abs(calc_subtotal - round(body.subtotal, 2)) > 0.5:
        raise HTTPException(status_code=400, detail="Subtotal mismatch")
    if abs(round(body.subtotal + body.delivery, 2) - round(body.total, 2)) > 0.5:
        raise HTTPException(status_code=400, detail="Total mismatch")
    if body.area == "outside" and not body.district.strip():
        raise HTTPException(status_code=400, detail="District is required for outside Dhaka")

    # Anti-tampering: validate every line price against the current DB price
    ids = list({i.id for i in body.items})
    db_products = await db.products.find({"product_id": {"$in": ids}}, {"_id": 0, "product_id": 1, "price": 1, "name": 1}).to_list(len(ids))
    price_map = {p["product_id"]: p for p in db_products}
    for it in body.items:
        if it.id not in price_map:
            raise HTTPException(status_code=400, detail=f"Product no longer available: {it.name}")
        if abs(float(price_map[it.id]["price"]) - float(it.price)) > 0.5:
            raise HTTPException(
                status_code=409,
                detail="Prices have been updated. Please refresh and review your cart.",
            )

    order_id = _generate_order_id()
    now = datetime.now(timezone.utc)
    placed_at = now.strftime("%d %b %Y, %H:%M UTC")

    doc = {
        "order_id": order_id,
        "user_id": user["user_id"] if user else None,
        "customer_name": body.customer_name.strip(),
        "customer_phone": body.customer_phone.strip(),
        "address": body.address.strip(),
        "district": body.district.strip() if body.area == "outside" else "Dhaka",
        "area": body.area,
        "note": (body.note or "").strip() or None,
        "items": [i.model_dump() for i in body.items],
        "subtotal": body.subtotal,
        "delivery": body.delivery,
        "total": body.total,
        "payment_method": "COD",
        "status": "pending",
        "created_at": now.isoformat(),
        "placed_at": placed_at,
    }
    await db.orders.insert_one(doc)

    # Save snapshot on the user for future auto-fill
    if user:
        snapshot = AddressSnapshot(
            name=doc["customer_name"],
            phone=doc["customer_phone"],
            address=doc["address"],
            district=doc["district"],
        ).model_dump()
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {"last_order_snapshot": snapshot, "phone": doc["customer_phone"]}},
        )

    # Fire-and-forget WhatsApp ping to the owner
    msg = _build_owner_message(doc)
    background_tasks.add_task(send_whatsapp, msg)

    return _to_public(doc)


@router.get("/mine", response_model=list[OrderPublic])
async def my_orders(
    db: AsyncIOMotorDatabase = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    if not user:
        return []
    docs = (
        await db.orders.find({"user_id": user["user_id"]}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(50)
    )
    return [_to_public(d) for d in docs]


@router.get("", response_model=list[OrderPublic])
async def list_all_orders(
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin=Depends(require_admin),
    limit: int = 200,
):
    docs = (
        await db.orders.find({}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(limit)
    )
    return [_to_public(d) for d in docs]
