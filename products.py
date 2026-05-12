"""Products router — public list, admin CRUD."""
from __future__ import annotations
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from models import ProductCreate, ProductUpdate, ProductPublic
from auth import require_admin

router = APIRouter(prefix="/products", tags=["products"])


def get_db(request: Request) -> AsyncIOMotorDatabase:
    return request.app.state.db


def _to_public(doc: dict) -> ProductPublic:
    return ProductPublic(
        product_id=doc["product_id"],
        name=doc["name"],
        desc=doc["desc"],
        price=doc["price"],
        category=doc["category"],
        badge=doc["badge"],
        is_featured=doc.get("is_featured", False),
        image=doc["image"],
        created_at=_parse_dt(doc.get("created_at")),
        updated_at=_parse_dt(doc.get("updated_at")),
    )


def _parse_dt(v):
    if isinstance(v, datetime):
        return v if v.tzinfo else v.replace(tzinfo=timezone.utc)
    if isinstance(v, str):
        try:
            dt = datetime.fromisoformat(v)
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    return datetime.now(timezone.utc)


async def _next_product_id(db: AsyncIOMotorDatabase) -> int:
    last = await db.products.find_one(sort=[("product_id", -1)], projection={"product_id": 1, "_id": 0})
    return (last["product_id"] + 1) if last else 101


@router.get("", response_model=list[ProductPublic])
async def list_products(db: AsyncIOMotorDatabase = Depends(get_db)):
    docs = (
        await db.products.find({}, {"_id": 0})
        .sort([("is_featured", -1), ("product_id", 1)])
        .to_list(500)
    )
    return [_to_public(d) for d in docs]


@router.post("", response_model=ProductPublic, status_code=201)
async def create_product(
    body: ProductCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin=Depends(require_admin),
):
    now = datetime.now(timezone.utc).isoformat()
    product_id = await _next_product_id(db)
    doc = {
        "product_id": product_id,
        **body.model_dump(),
        "created_at": now,
        "updated_at": now,
    }
    await db.products.insert_one(doc)
    return _to_public(doc)


@router.patch("/{product_id}", response_model=ProductPublic)
async def update_product(
    product_id: int,
    body: ProductUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin=Depends(require_admin),
):
    updates = {k: v for k, v in body.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.products.update_one({"product_id": product_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    doc = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    return _to_public(doc)


@router.delete("/{product_id}", status_code=204)
async def delete_product(
    product_id: int,
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin=Depends(require_admin),
):
    result = await db.products.delete_one({"product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return


# ---------- Seeding ----------
SEED_PRODUCTS = [
    {
        "product_id": 101,
        "name": "Special Combo: Word Spelling + Memory Chess",
        "desc": "2 educational games in one bundle — endless learning & fun. Save big!",
        "price": 990,
        "category": "educational",
        "badge": "Combo Offer",
        "is_featured": True,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/358xp9ik_file_00000000fd6071f4bdc07f83870dc209.png",
    },
    {
        "product_id": 102,
        "name": "Word Spelling Game",
        "desc": "Roll, ring & spell! Letter cubes + flashcards build vocabulary for ages 3+.",
        "price": 599,
        "category": "educational",
        "badge": "Educational",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/kw9xs71s_file_0000000084d4720b8cc69d6fedd274b9.png",
    },
    {
        "product_id": 103,
        "name": "Memory Chess Game",
        "desc": "Wooden colour-memory match game — boosts memory & strategy. 36 months+.",
        "price": 549,
        "category": "puzzle",
        "badge": "Puzzle",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/k645dl5r_file_0000000030747243b32c1f582a2e2ef1.png",
    },
    {
        "product_id": 104,
        "name": "Slide Penguin Climbing Toy",
        "desc": "Musical penguin staircase with lights & slides — playful action fun for 3+.",
        "price": 699,
        "category": "baby",
        "badge": "Baby",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/7vx0qk7t_pixelcut-export-1777054185969~2.png",
    },
    {
        "product_id": 105,
        "name": "DIY Screw Vehicle Set",
        "desc": "Build-it-yourself fire trucks, police car & more with a real screwdriver. 3+.",
        "price": 599,
        "category": "stem",
        "badge": "STEM",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/qqmqao3k_FB_IMG_1778267398322.jpg",
    },
    {
        "product_id": 106,
        "name": "Cool Cute Bus Water Bottle",
        "desc": "Adorable bus-shaped sipper bottle for tiny travellers — leak-proof straw lid.",
        "price": 249,
        "category": "baby",
        "badge": "Baby",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/fsabjk1p_FB_IMG_1778267411431.jpg",
    },
    {
        "product_id": 107,
        "name": "Electric Gear Building Blocks · 97pc",
        "desc": "97-piece motorised gear & block set — DIY creative puzzle series.",
        "price": 299,
        "category": "stem",
        "badge": "STEM",
        "is_featured": False,
        "image": "https://customer-assets.emergentagent.com/job_tahiya-kidomart/artifacts/rcvozop0_FB_IMG_1778267422099.jpg",
    },
]


async def seed_products_if_empty(db: AsyncIOMotorDatabase):
    count = await db.products.count_documents({})
    if count > 0:
        return
    now = datetime.now(timezone.utc).isoformat()
    docs = [{**p, "created_at": now, "updated_at": now} for p in SEED_PRODUCTS]
    await db.products.insert_many(docs)
