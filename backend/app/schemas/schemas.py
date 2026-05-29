"""
Pydantic v2 schemas — request bodies and response models.
"""
from __future__ import annotations
from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email:     EmailStr
    full_name: str = Field(..., min_length=2, max_length=255)
    password:  str = Field(..., min_length=8)
    role:      str = "staff"

class UserOut(BaseModel):
    id:        int
    email:     str
    full_name: str
    role:      str
    is_active: bool
    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserOut

class LoginRequest(BaseModel):
    email:    EmailStr
    password: str


# ── Customers ─────────────────────────────────────────────────────────────────

class CustomerOut(BaseModel):
    id:          int
    full_name:   str
    email:       str
    phone:       Optional[str]
    visit_count: int
    model_config = {"from_attributes": True}


# ── Reservations ──────────────────────────────────────────────────────────────

# Exact labels from: SELECT unnest(enum_range(NULL::occasiontype));
VALID_OCCASIONS = {
    "BIRTHDAY", "ANNIVERSARY", "BUSINESS",
    "DATE", "CELEBRATION", "CUPPING", "OTHER",
}


class ReservationCreate(BaseModel):
    name:             str = Field(..., min_length=2, max_length=255, alias="name")
    email:            EmailStr
    phone:            Optional[str] = None
    date:             str = Field(..., description="YYYY-MM-DD")
    time:             str = Field(..., description="e.g. 7:00 PM")
    guests:           int = Field(..., ge=1, le=20)
    occasion:         Optional[str] = None
    special_requests: Optional[str] = None

    model_config = {"populate_by_name": True}

    @field_validator("date")
    @classmethod
    def validate_date(cls, v):
        from datetime import date
        try:
            datetime.strptime(v, "%Y-%m-%d")
        except ValueError:
            raise ValueError("date must be YYYY-MM-DD")
        return v

    @field_validator("occasion")
    @classmethod
    def validate_occasion(cls, v):
        """
        Normalise to uppercase and validate against the occasiontype enum.
        Accepts any case from the frontend (e.g. 'Date' → 'DATE').
        None / missing is allowed (nullable column).
        """
        if v is None:
            return v
        normalised = v.strip().upper()
        if normalised not in VALID_OCCASIONS:
            raise ValueError(
                f"occasion must be one of: {', '.join(sorted(VALID_OCCASIONS))}. Got '{v}'."
            )
        return normalised   # always store/send uppercase to match Postgres enum


class ReservationOut(BaseModel):
    id:               int
    guest_name:       str
    guest_email:      str
    guest_phone:      Optional[str]
    date:             str
    time:             str
    guests:           int
    occasion:         Optional[str]
    special_requests: Optional[str]
    status:           str
    created_at:       datetime
    model_config = {"from_attributes": True}

class ReservationStatusUpdate(BaseModel):
    status: str


# ── Menu ──────────────────────────────────────────────────────────────────────

class MenuCategoryOut(BaseModel):
    id:        int
    name:      str
    slug:      str
    is_active: bool
    model_config = {"from_attributes": True}

class MenuItemCreate(BaseModel):
    category_id:  int
    name:         str = Field(..., max_length=255)
    origin:       Optional[str] = None
    description:  Optional[str] = None
    price:        Decimal = Field(..., gt=0)
    badge:        Optional[str] = None
    is_available: bool = True
    is_vegetarian:bool = True
    image_url:    Optional[str] = None
    sort_order:   int = 0

class MenuItemOut(BaseModel):
    id:           int
    category_id:  int
    name:         str
    origin:       Optional[str]
    description:  Optional[str]
    price:        Decimal
    badge:        Optional[str]
    is_available: bool
    is_vegetarian:bool
    image_url:    Optional[str]
    model_config = {"from_attributes": True}

class MenuCategoryWithItems(MenuCategoryOut):
    items: List[MenuItemOut] = []


# ── Newsletter ────────────────────────────────────────────────────────────────

class NewsletterSubscribeRequest(BaseModel):
    email:  EmailStr
    source: Optional[str] = "footer"

class NewsletterOut(BaseModel):
    id:    int
    email: str
    model_config = {"from_attributes": True}


# ── Contact ───────────────────────────────────────────────────────────────────

class ContactMessageCreate(BaseModel):
    name:    str = Field(..., min_length=2)
    email:   EmailStr
    subject: Optional[str] = None
    message: str = Field(..., min_length=10)

class ContactMessageOut(BaseModel):
    id:         int
    name:       str
    email:      str
    subject:    Optional[str]
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Generic ───────────────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
    success: bool = True