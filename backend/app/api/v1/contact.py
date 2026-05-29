"""Contact router"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.models import ContactMessage
from app.schemas.schemas import ContactMessageCreate, ContactMessageOut, MessageResponse

router = APIRouter()


@router.post("/", response_model=MessageResponse, status_code=201)
async def send_message(payload: ContactMessageCreate, db: AsyncSession = Depends(get_db)):
    msg = ContactMessage(
        name=payload.name,
        email=payload.email,
        subject=payload.subject,
        message=payload.message,
    )
    db.add(msg)
    # TODO: Forward to admin email via background task
    return {"message": "Your message has been received. We'll respond within 24 hours.", "success": True}
