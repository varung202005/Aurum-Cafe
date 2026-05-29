"""
ORM Models — Aurum Café Database Schema
========================================

Tables:
  users           — admin / staff accounts
  customers       — guest profiles (created on first reservation)
  reservations    — table bookings
  menu_categories — e.g. Coffee, Teas, Pastries, Brunch
  menu_items      — individual menu entries with pricing
  orders          — in-café orders (linked to reservation or walk-in)
  order_items     — line items in an order
  newsletter_subs — email newsletter subscribers
  contact_messages — contact form submissions
"""

import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean, Column, DateTime, Enum, ForeignKey,
    Integer, Numeric, String, Text, UniqueConstraint
)
from sqlalchemy.dialects.postgresql import ENUM as PG_ENUM
from sqlalchemy.orm import relationship

from app.core.database import Base


def now_utc():
    return datetime.now(timezone.utc)


# ── Enums ─────────────────────────────────────────────────────────────────────

class ReservationStatus(str, enum.Enum):
    PENDING   = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"
    NO_SHOW   = "no_show"


class OccasionType(str, enum.Enum):
    BIRTHDAY    = "BIRTHDAY"
    ANNIVERSARY = "ANNIVERSARY"
    BUSINESS    = "BUSINESS"
    DATE        = "DATE"
    CELEBRATION = "CELEBRATION"
    CUPPING     = "CUPPING"
    OTHER       = "OTHER"


# Matches the existing `occasiontype` enum in Postgres exactly (all uppercase).
# create_type=False — do NOT issue CREATE TYPE, it already exists in the DB.
_occasion_pg_enum = PG_ENUM(
    "BIRTHDAY", "ANNIVERSARY", "BUSINESS", "DATE",
    "CELEBRATION", "CUPPING", "OTHER",
    name="occasiontype",
    create_type=False,
)


class OrderStatus(str, enum.Enum):
    OPEN      = "open"
    PREPARING = "preparing"
    SERVED    = "served"
    BILLED    = "billed"
    CANCELLED = "cancelled"


# ── Users (staff / admin) ──────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    email         = Column(String(255), unique=True, nullable=False, index=True)
    full_name     = Column(String(255), nullable=False)
    hashed_pw     = Column(String(255), nullable=False)
    role          = Column(String(50), default="staff")          # staff | admin
    is_active     = Column(Boolean, default=True)
    created_at    = Column(DateTime(timezone=True), default=now_utc)
    updated_at    = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)


# ── Customers (guest profiles) ─────────────────────────────────────────────────

class Customer(Base):
    __tablename__ = "customers"

    id            = Column(Integer, primary_key=True, index=True)
    full_name     = Column(String(255), nullable=False)
    email         = Column(String(255), unique=True, nullable=False, index=True)
    phone         = Column(String(30))
    notes         = Column(Text)                                 # staff notes / preferences
    visit_count   = Column(Integer, default=0)
    created_at    = Column(DateTime(timezone=True), default=now_utc)

    reservations  = relationship("Reservation", back_populates="customer")


# ── Reservations ───────────────────────────────────────────────────────────────

class Reservation(Base):
    __tablename__ = "reservations"

    id               = Column(Integer, primary_key=True, index=True)
    customer_id      = Column(Integer, ForeignKey("customers.id"), nullable=True)
    # Denormalised guest info (for walk-ins / pre-customer-creation)
    guest_name       = Column(String(255), nullable=False)
    guest_email      = Column(String(255), nullable=False)
    guest_phone      = Column(String(30))
    # Booking details
    date             = Column(String(20), nullable=False)        # ISO date string YYYY-MM-DD
    time             = Column(String(20), nullable=False)        # e.g. "7:00 PM"
    guests           = Column(Integer, nullable=False)
    occasion         = Column(_occasion_pg_enum, nullable=True)  # uses occasiontype
    special_requests = Column(Text)
    status           = Column(
        Enum(ReservationStatus),
        default=ReservationStatus.PENDING,
        nullable=False,
    )
    confirmed_by     = Column(Integer, ForeignKey("users.id"), nullable=True)
    confirmation_sent_at = Column(DateTime(timezone=True), nullable=True)
    created_at       = Column(DateTime(timezone=True), default=now_utc)
    updated_at       = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    customer         = relationship("Customer", back_populates="reservations")
    order            = relationship("Order", back_populates="reservation", uselist=False)


# ── Menu ───────────────────────────────────────────────────────────────────────

class MenuCategory(Base):
    __tablename__ = "menu_categories"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(100), unique=True, nullable=False)
    slug        = Column(String(100), unique=True, nullable=False)
    sort_order  = Column(Integer, default=0)
    is_active   = Column(Boolean, default=True)

    items       = relationship("MenuItem", back_populates="category")


class MenuItem(Base):
    __tablename__ = "menu_items"

    id           = Column(Integer, primary_key=True, index=True)
    category_id  = Column(Integer, ForeignKey("menu_categories.id"), nullable=False)
    name         = Column(String(255), nullable=False)
    origin       = Column(String(255))
    description  = Column(Text)
    price        = Column(Numeric(10, 2), nullable=False)
    badge        = Column(String(50))                            # Signature | Rare | Popular | etc.
    is_available = Column(Boolean, default=True)
    is_vegetarian= Column(Boolean, default=True)
    image_url    = Column(String(500))
    sort_order   = Column(Integer, default=0)
    created_at   = Column(DateTime(timezone=True), default=now_utc)

    category     = relationship("MenuCategory", back_populates="items")
    order_items  = relationship("OrderItem", back_populates="menu_item")


# ── Orders ─────────────────────────────────────────────────────────────────────

class Order(Base):
    __tablename__ = "orders"

    id             = Column(Integer, primary_key=True, index=True)
    reservation_id = Column(Integer, ForeignKey("reservations.id"), nullable=True)
    table_number   = Column(String(20))
    status         = Column(Enum(OrderStatus), default=OrderStatus.OPEN, nullable=False)
    subtotal       = Column(Numeric(10, 2), default=0)
    tax            = Column(Numeric(10, 2), default=0)
    total          = Column(Numeric(10, 2), default=0)
    notes          = Column(Text)
    created_at     = Column(DateTime(timezone=True), default=now_utc)
    updated_at     = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    reservation    = relationship("Reservation", back_populates="order")
    items          = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id           = Column(Integer, primary_key=True, index=True)
    order_id     = Column(Integer, ForeignKey("orders.id"), nullable=False)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"), nullable=False)
    quantity     = Column(Integer, nullable=False, default=1)
    unit_price   = Column(Numeric(10, 2), nullable=False)
    notes        = Column(String(500))

    order        = relationship("Order", back_populates="items")
    menu_item    = relationship("MenuItem", back_populates="order_items")


# ── Newsletter ─────────────────────────────────────────────────────────────────

class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    id           = Column(Integer, primary_key=True, index=True)
    email        = Column(String(255), unique=True, nullable=False, index=True)
    is_active    = Column(Boolean, default=True)
    subscribed_at= Column(DateTime(timezone=True), default=now_utc)
    source       = Column(String(100), default="footer")         # hero | footer | popup


# ── Contact messages ───────────────────────────────────────────────────────────

class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(255), nullable=False)
    email       = Column(String(255), nullable=False)
    subject     = Column(String(500))
    message     = Column(Text, nullable=False)
    is_read     = Column(Boolean, default=False)
    created_at  = Column(DateTime(timezone=True), default=now_utc)