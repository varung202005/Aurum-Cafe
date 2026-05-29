"""
Menu router
  GET  /                   — full menu with categories (public)
  GET  /categories          — category list (public)
  POST /items               — create item (admin)
  PATCH /items/{id}         — update item (admin)
  DELETE /items/{id}        — delete item (admin)
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.models import MenuCategory, MenuItem
from app.schemas.schemas import MenuCategoryWithItems, MenuItemCreate, MenuItemOut, MessageResponse

router = APIRouter()


@router.get("/", response_model=List[MenuCategoryWithItems])
async def get_full_menu(db: AsyncSession = Depends(get_db)):
    """Return all active categories with their available items."""
    cats_result = await db.execute(
        select(MenuCategory).where(MenuCategory.is_active == True).order_by(MenuCategory.sort_order)
    )
    categories = cats_result.scalars().all()

    out = []
    for cat in categories:
        items_result = await db.execute(
            select(MenuItem)
            .where(MenuItem.category_id == cat.id, MenuItem.is_available == True)
            .order_by(MenuItem.sort_order)
        )
        items = items_result.scalars().all()
        out.append({**cat.__dict__, "items": items})

    return out


@router.post("/items", response_model=MenuItemOut, status_code=status.HTTP_201_CREATED)
async def create_menu_item(
    payload: MenuItemCreate,
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    item = MenuItem(**payload.model_dump())
    db.add(item)
    await db.flush()
    await db.refresh(item)
    return item


@router.patch("/items/{item_id}/toggle", response_model=MenuItemOut)
async def toggle_item_availability(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.is_available = not item.is_available
    await db.flush()
    await db.refresh(item)
    return item


@router.delete("/items/{item_id}", response_model=MessageResponse)
async def delete_menu_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    _: int = Depends(get_current_user_id),
):
    result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await db.delete(item)
    return {"message": f"Menu item #{item_id} deleted"}
