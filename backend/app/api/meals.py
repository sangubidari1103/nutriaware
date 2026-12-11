from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models import MealPlan, MealEntry, Food
from app.schemas import MealPlanCreate, MealPlanOut

router = APIRouter()


@router.get("", response_model=list[MealPlanOut])
def list_meal_plans(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return (
        db.query(MealPlan)
        .options(joinedload(MealPlan.entries).joinedload(MealEntry.food))
        .filter(MealPlan.user_id == current_user.id)
        .order_by(MealPlan.created_at.desc())
        .all()
    )


@router.post("", response_model=MealPlanOut, status_code=201)
def create_meal_plan(
    plan_in: MealPlanCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    plan = MealPlan(
        user_id=current_user.id,
        name=plan_in.name,
        date=plan_in.date,
        dietary_preference=plan_in.dietary_preference,
    )
    db.add(plan)
    db.flush()

    totals = {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fat": 0.0}
    for e in plan_in.entries:
        food = db.query(Food).filter(Food.id == e.food_id).first()
        if not food:
            raise HTTPException(status_code=404, detail=f"Food {e.food_id} not found")
        factor = e.quantity_g / food.serving_amount_g
        entry = MealEntry(
            meal_plan_id=plan.id,
            meal_type=e.meal_type,
            food_id=e.food_id,
            quantity_g=e.quantity_g,
        )
        db.add(entry)
        totals["calories"] += food.calories * factor
        totals["protein"] += food.protein_g * factor
        totals["carbs"] += food.carbs_g * factor
        totals["fat"] += food.fat_g * factor

    plan.total_calories = round(totals["calories"], 1)
    plan.total_protein_g = round(totals["protein"], 1)
    plan.total_carbs_g = round(totals["carbs"], 1)
    plan.total_fat_g = round(totals["fat"], 1)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/{plan_id}", response_model=MealPlanOut)
def get_meal_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    plan = (
        db.query(MealPlan)
        .options(joinedload(MealPlan.entries).joinedload(MealEntry.food))
        .filter(MealPlan.id == plan_id, MealPlan.user_id == current_user.id)
        .first()
    )
    if not plan:
        raise HTTPException(status_code=404, detail="Meal plan not found")
    return plan


@router.delete("/{plan_id}", status_code=204)
def delete_meal_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    plan = db.query(MealPlan).filter(MealPlan.id == plan_id, MealPlan.user_id == current_user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Meal plan not found")
    db.delete(plan)
    db.commit()
    return None
