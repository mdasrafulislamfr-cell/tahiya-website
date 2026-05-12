"""Pydantic models for Tahiya KidoMart."""
from __future__ import annotations
from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field, EmailStr


# ----------------- Users -----------------
class AddressSnapshot(BaseModel):
    name: str = ""
    phone: str = ""
    address: str = ""
    district: str = ""


class UserPublic(BaseModel):
    user_id: str
    email: EmailStr
    name: str
    phone: Optional[str] = None
    role: Literal["customer", "admin"] = "customer"
    provider: Literal["email", "google"] = "email"
    last_order_snapshot: Optional[AddressSnapshot] = None
    created_at: datetime


class SignupEmailRequest(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=80)
    password: str = Field(..., min_length=6, max_length=128)
    phone: Optional[str] = None


class LoginEmailRequest(BaseModel):
    email: EmailStr
    password: str


# ----------------- Reviews -----------------
class ReviewCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    phone: str = Field(..., min_length=10, max_length=20)
    rating: int = Field(..., ge=1, le=5)
    text: str = Field(..., min_length=4, max_length=600)


class ReviewPublic(BaseModel):
    review_id: str
    name: str
    rating: int
    text: str
    created_at: datetime
    initials: str


# ----------------- Orders -----------------
class OrderItem(BaseModel):
    id: int
    name: str
    price: float
    qty: int


class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    desc: str = Field(..., min_length=4, max_length=400)
    price: float = Field(..., gt=0, le=1_000_000)
    category: Literal["educational", "puzzle", "baby", "stem"]
    badge: str = Field(..., min_length=2, max_length=40)
    is_featured: bool = False
    image: str = Field(..., min_length=10, max_length=600)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=160)
    desc: Optional[str] = Field(None, min_length=4, max_length=400)
    price: Optional[float] = Field(None, gt=0, le=1_000_000)
    category: Optional[Literal["educational", "puzzle", "baby", "stem"]] = None
    badge: Optional[str] = Field(None, min_length=2, max_length=40)
    is_featured: Optional[bool] = None
    image: Optional[str] = Field(None, min_length=10, max_length=600)


class ProductPublic(ProductBase):
    product_id: int
    created_at: datetime
    updated_at: datetime


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=80)
    customer_phone: str = Field(..., min_length=10, max_length=20)
    address: str = Field(..., min_length=4, max_length=400)
    district: str = Field(..., min_length=2, max_length=40)
    area: Literal["dhaka", "outside"]
    note: Optional[str] = None
    items: List[OrderItem]
    subtotal: float
    delivery: float
    total: float
    payment_method: Literal["COD"] = "COD"


class OrderPublic(BaseModel):
    order_id: str
    customer_name: str
    customer_phone: str
    address: str
    district: str
    area: Literal["dhaka", "outside"]
    note: Optional[str] = None
    items: List[OrderItem]
    subtotal: float
    delivery: float
    total: float
    payment_method: str
    status: str
    created_at: datetime
    placed_at: str
