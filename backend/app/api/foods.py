from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

from app.db.database import get_db
from app.models import Food, Category
from app.schemas import FoodOut, FoodSearchParams

router = APIRouter()


@router.get("", response_model=list[FoodOut])
def list_foods(
    q: str | None = Query(None),
    category: str | None = Query(None),
    vegetarian: bool | None = Query(None),
    limit: int = Query(50, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Food).options(joinedload(Food.category))
    if q:
        query = query.filter(Food.name.ilike(f"%{q}%"))
    if category:
        query = query.join(Category).filter(Category.slug == category)
    if vegetarian is not None:
        query = query.filter(Food.is_vegetarian == vegetarian)
    foods = query.offset(offset).limit(limit).all()
    return foods


@router.get("/categories", response_model=list[dict])
def categories(db: Session = Depends(get_db)):
    cats = db.query(Category).all()
    return [{"id": c.id, "name": c.name, "slug": c.slug} for c in cats]


@router.get("/{food_id}", response_model=FoodOut)
def get_food(food_id: int, db: Session = Depends(get_db)):
    food = db.query(Food).options(joinedload(Food.category)).filter(Food.id == food_id).first()
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return food
