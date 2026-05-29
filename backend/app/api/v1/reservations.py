"""
Reservations router — with real DB save + email confirmation
"""
from typing import List, Optional
import logging
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.models import Reservation, Customer, ReservationStatus
from app.schemas.schemas import ReservationCreate, ReservationOut, ReservationStatusUpdate, MessageResponse
from app.services.email_service import send_reservation_confirmation, send_admin_notification

router = APIRouter()
logger = logging.getLogger(__name__)


async def _get_or_create_customer(db: AsyncSession, name: str, email: str, phone: Optional[str]) -> Customer:
    result = await db.execute(select(Customer).where(Customer.email == email))
    customer = result.scalar_one_or_none()
    if not customer:
        customer = Customer(full_name=name, email=email, phone=phone)
        db.add(customer)
        await db.flush()
    return customer


def _send_emails_in_background(
    guest_email: str, guest_name: str, date: str, time: str,
    guests: int, occasion: Optional[str], special_requests: Optional[str], reservation_id: int
):
    """Runs in a background thread — won't block the HTTP response."""
    send_reservation_confirmation(
        guest_email=guest_email, guest_name=guest_name,
        date=date, time=time, guests=guests, occasion=occasion, reservation_id=reservation_id,
    )
    send_admin_notification(
        guest_name=guest_name, guest_email=guest_email,
        date=date, time=time, guests=guests, occasion=occasion,
        special_requests=special_requests, reservation_id=reservation_id,
    )


@router.post("/", response_model=ReservationOut, status_code=status.HTTP_201_CREATED)
async def create_reservation(
    payload: ReservationCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """
    Public endpoint — saves to DB and emails guest + admin.
    Email is sent in the background so the API responds immediately.
    """
    # 1. Upsert customer
    customer = await _get_or_create_customer(db, payload.name, payload.email, payload.phone)
    customer.visit_count += 1

    # 2. Create reservation row
    reservation = Reservation(
        customer_id=customer.id,
        guest_name=payload.name,
        guest_email=payload.email,
        guest_phone=payload.phone,
        date=payload.date,
        time=payload.time,
        guests=payload.guests,
        occasion=payload.occasion,
        special_requests=payload.special_requests,
        status=ReservationStatus.PENDING,
    )
    db.add(reservation)
    await db.flush()
    await db.refresh(reservation)

    logger.info(f"Reservation #{reservation.id} created for {payload.email} on {payload.date} at {payload.time}")

    # 3. Send emails in background (non-blocking)
    background_tasks.add_task(
        _send_emails_in_background,
        payload.email, payload.name, payload.date, payload.time,
        payload.guests, payload.occasion, payload.special_requests, reservation.id,
    )

    return reservation


@router.get("/", response_model=List[ReservationOut])
async def list_reservations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
    status_filter: Optional[str] = Query(None, alias="status"),
    date: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    q = select(Reservation).order_by(Reservation.date, Reservation.time)
    if status_filter:
        q = q.where(Reservation.status == status_filter)
    if date:
        q = q.where(Reservation.date == date)
    result = await db.execute(q.offset(skip).limit(limit))
    return result.scalars().all()


@router.get("/{reservation_id}", response_model=ReservationOut)
async def get_reservation(
    reservation_id: int,
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    result = await db.execute(select(Reservation).where(Reservation.id == reservation_id))
    r = result.scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return r


@router.patch("/{reservation_id}/status", response_model=ReservationOut)
async def update_reservation_status(
    reservation_id: int,
    payload: ReservationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    result = await db.execute(select(Reservation).where(Reservation.id == reservation_id))
    r = result.scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=404, detail="Reservation not found")
    try:
        r.status = ReservationStatus(payload.status)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid status: {payload.status}")
    r.confirmed_by = user_id
    await db.flush()
    await db.refresh(r)
    return r


@router.delete("/{reservation_id}", response_model=MessageResponse)
async def cancel_reservation(
    reservation_id: int,
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    result = await db.execute(select(Reservation).where(Reservation.id == reservation_id))
    r = result.scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=404, detail="Reservation not found")
    r.status = ReservationStatus.CANCELLED
    return {"message": f"Reservation #{reservation_id} cancelled"}
