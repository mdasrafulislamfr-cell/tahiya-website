"""Reviews router — auto-publish reviews, admin can delete."""
from __future__ import annotations
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from models import ReviewCreate, ReviewPublic
from auth import require_admin, get_current_user_optional

router = APIRouter(prefix="/reviews", tags=["reviews"])


def get_db(request: Request) -> AsyncIOMotorDatabase:
    return request.app.state.db


def _initials(name: str) -> str:
    parts = [p for p in name.strip().split() if p]
    if not parts:
        return "?"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def _to_public(doc: dict) -> ReviewPublic:
    created_at = doc.get("created_at")
    if isinstance(created_at, str):
        try:
            created_at = datetime.fromisoformat(created_at)
        except ValueError:
            created_at = datetime.now(timezone.utc)
    return ReviewPublic(
        review_id=doc["review_id"],
        name=doc["name"],
        rating=doc["rating"],
        text=doc["text"],
        created_at=created_at,
        initials=_initials(doc.get("name", "")),
    )


@router.post("", response_model=ReviewPublic, status_code=201)
async def create_review(
    body: ReviewCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    review_id = f"rev_{uuid.uuid4().hex[:14]}"
    doc = {
        "review_id": review_id,
        "name": body.name.strip(),
        "phone": body.phone.strip(),
        "rating": int(body.rating),
        "text": body.text.strip(),
        "user_id": user.get("user_id") if user else None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.reviews.insert_one(doc)
    return _to_public(doc)


@router.get("", response_model=list[ReviewPublic])
async def list_reviews(db: AsyncIOMotorDatabase = Depends(get_db), limit: int = 50):
    docs = (
        await db.reviews.find({}, {"_id": 0, "phone": 0})
        .sort("created_at", -1)
        .to_list(limit)
    )
    return [_to_public(d) for d in docs]


@router.delete("/{review_id}", status_code=204)
async def delete_review(
    review_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin=Depends(require_admin),
):
    result = await db.reviews.delete_one({"review_id": review_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
    return
