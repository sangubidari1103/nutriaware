from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models import Feedback, User
from app.schemas import FeedbackCreate, FeedbackOut

router = APIRouter()


@router.post("", response_model=FeedbackOut, status_code=201)
def create_feedback(
    feedback_in: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    feedback = Feedback(user_id=current_user.id, **feedback_in.model_dump())
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


@router.get("", response_model=list[FeedbackOut])
def list_feedback(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin),
):
    return db.query(Feedback).order_by(Feedback.created_at.desc()).all()
