"""Auth router: Email+Password and Emergent Google session-id exchange.

REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
"""
from __future__ import annotations
import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional

import httpx
from fastapi import APIRouter, HTTPException, Request, Response, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from models import (
    SignupEmailRequest,
    LoginEmailRequest,
    UserPublic,
    AddressSnapshot,
)
from security import hash_password, verify_password

logger = logging.getLogger("auth")
router = APIRouter(prefix="/auth", tags=["auth"])

SESSION_DAYS = 7
EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"


def admin_email() -> str:
    return os.environ.get("ADMIN_EMAIL", "").strip().lower()


def is_admin(email: str) -> bool:
    return bool(email) and email.strip().lower() == admin_email()


# --------------- DB dependency ---------------
def get_db(request: Request) -> AsyncIOMotorDatabase:
    return request.app.state.db


# --------------- Helpers ---------------
def _new_user_id() -> str:
    return f"user_{uuid.uuid4().hex[:12]}"


def _new_session_token() -> str:
    return uuid.uuid4().hex + uuid.uuid4().hex  # 64-char hex


def _to_public(doc: dict) -> UserPublic:
    snap = doc.get("last_order_snapshot")
    return UserPublic(
        user_id=doc["user_id"],
        email=doc["email"],
        name=doc.get("name", ""),
        phone=doc.get("phone"),
        role=doc.get("role", "customer"),
        provider=doc.get("provider", "email"),
        last_order_snapshot=AddressSnapshot(**snap) if isinstance(snap, dict) else None,
        created_at=_parse_dt(doc.get("created_at")),
    )


def _parse_dt(v) -> datetime:
    if isinstance(v, datetime):
        return v if v.tzinfo else v.replace(tzinfo=timezone.utc)
    if isinstance(v, str):
        try:
            dt = datetime.fromisoformat(v)
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    return datetime.now(timezone.utc)


async def _create_session(
    db: AsyncIOMotorDatabase, user_id: str, response: Response
) -> str:
    token = _new_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    await db.user_sessions.insert_one(
        {
            "user_id": user_id,
            "session_token": token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    # HttpOnly cookie. samesite=None + secure=True allows cross-site usage behind ingress.
    response.set_cookie(
        key="session_token",
        value=token,
        max_age=SESSION_DAYS * 24 * 3600,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )
    return token


async def _get_user_from_token(db: AsyncIOMotorDatabase, token: str) -> Optional[dict]:
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    expires_at = _parse_dt(sess.get("expires_at"))
    if expires_at < datetime.now(timezone.utc):
        return None
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    return user


def _extract_token(request: Request) -> str:
    token = request.cookies.get("session_token", "")
    if not token:
        auth_header = request.headers.get("authorization", "")
        if auth_header.lower().startswith("bearer "):
            token = auth_header[7:].strip()
    return token


async def get_current_user(request: Request) -> dict:
    """Reusable dependency for any endpoint that requires login."""
    db: AsyncIOMotorDatabase = request.app.state.db
    token = _extract_token(request)
    user = await _get_user_from_token(db, token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


async def get_current_user_optional(request: Request) -> Optional[dict]:
    db: AsyncIOMotorDatabase = request.app.state.db
    token = _extract_token(request)
    return await _get_user_from_token(db, token)


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


# ----------------- Routes -----------------
@router.post("/signup", response_model=UserPublic)
async def signup(
    body: SignupEmailRequest,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    email = body.email.lower().strip()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists. Please log in.")

    user_id = _new_user_id()
    doc = {
        "user_id": user_id,
        "email": email,
        "name": body.name.strip(),
        "phone": (body.phone or "").strip() or None,
        "role": "admin" if is_admin(email) else "customer",
        "provider": "email",
        "password_hash": hash_password(body.password),
        "last_order_snapshot": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    await _create_session(db, user_id, response)
    return _to_public(doc)


@router.post("/login", response_model=UserPublic)
async def login(
    body: LoginEmailRequest,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    await _create_session(db, user["user_id"], response)
    return _to_public(user)


@router.post("/google/exchange", response_model=UserPublic)
async def google_exchange(
    request: Request,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Exchange a one-time session_id (from Emergent OAuth) for a long-lived session."""
    body = await request.json()
    session_id = (body or {}).get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id is required")

    async with httpx.AsyncClient(timeout=15.0) as client:
        r = await client.get(
            EMERGENT_SESSION_URL, headers={"X-Session-ID": session_id}
        )
    if r.status_code != 200:
        logger.warning("Emergent session-data failed: %s %s", r.status_code, r.text[:200])
        raise HTTPException(status_code=401, detail="Could not verify Google session.")
    data = r.json()
    email = (data.get("email") or "").lower().strip()
    name = data.get("name") or email.split("@")[0]
    if not email:
        raise HTTPException(status_code=401, detail="Google profile missing email.")

    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        user_id = _new_user_id()
        user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "phone": None,
            "role": "admin" if is_admin(email) else "customer",
            "provider": "google",
            "last_order_snapshot": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(user)
    else:
        # Promote to admin if email matches and not already admin
        updates = {}
        if is_admin(email) and user.get("role") != "admin":
            updates["role"] = "admin"
        if name and not user.get("name"):
            updates["name"] = name
        if updates:
            await db.users.update_one({"user_id": user["user_id"]}, {"$set": updates})
            user.update(updates)

    await _create_session(db, user["user_id"], response)
    return _to_public(user)


@router.get("/me", response_model=UserPublic)
async def me(user: dict = Depends(get_current_user)):
    return _to_public(user)


@router.post("/logout")
async def logout(request: Request, response: Response, db: AsyncIOMotorDatabase = Depends(get_db)):
    token = _extract_token(request)
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}
