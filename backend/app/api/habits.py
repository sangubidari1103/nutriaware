from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models import UserHabit, HydrationRecord
from app.schemas import HabitCreate, HabitOut, HydrationCreate, HydrationOut

router = APIRouter()


@router.post("/habits", response_model=HabitOut, status_code=201)
def create_habit(
    habit_in: HabitCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    habit = UserHabit(user_id=current_user.id, **habit_in.model_dump())
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


@router.get("/habits", response_model=list[HabitOut])
def list_habits(
    habit_type: str | None = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(UserHabit).filter(UserHabit.user_id == current_user.id)
    if habit_type:
        query = query.filter(UserHabit.habit_type == habit_type)
    return query.order_by(UserHabit.date.desc()).all()


@router.post("/hydration", response_model=HydrationOut, status_code=201)
def add_hydration(
    hydration_in: HydrationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    record = HydrationRecord(user_id=current_user.id, **hydration_in.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/hydration", response_model=list[HydrationOut])
def list_hydration(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return (
        db.query(HydrationRecord)
        .filter(HydrationRecord.user_id == current_user.id)
        .order_by(HydrationRecord.date.desc())
        .limit(30)
        .all()
    )
