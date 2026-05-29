"""Newsletter router"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.models.models import NewsletterSubscriber
from app.schemas.schemas import NewsletterSubscribeRequest, NewsletterOut, MessageResponse

router = APIRouter()


@router.post("/subscribe", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def subscribe(payload: NewsletterSubscribeRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == payload.email)
    )
    existing = result.scalar_one_or_none()

    if existing:
        if existing.is_active:
            return {"message": "You're already subscribed!", "success": True}
        # Re-subscribe
        existing.is_active = True
        return {"message": "Welcome back! You've been re-subscribed.", "success": True}

    sub = NewsletterSubscriber(email=payload.email, source=payload.source or "footer")
    db.add(sub)
    return {"message": "Thank you for subscribing to Aurum's dispatches.", "success": True}


@router.delete("/unsubscribe", response_model=MessageResponse)
async def unsubscribe(email: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == email)
    )
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Email not found")
    sub.is_active = False
    return {"message": "You've been unsubscribed.", "success": True}
