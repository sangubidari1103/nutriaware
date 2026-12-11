import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.models import QuizQuestion, QuizAttempt, User
from app.schemas import QuizQuestionOut, QuizSubmit, QuizResult

router = APIRouter()


@router.get("/questions", response_model=list[QuizQuestionOut])
def get_questions(
    category: str | None = None,
    difficulty: str | None = None,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    query = db.query(QuizQuestion).filter(QuizQuestion.is_active == True)  # noqa: E712
    if category:
        query = query.filter(QuizQuestion.category == category)
    if difficulty:
        query = query.filter(QuizQuestion.difficulty == difficulty)
    questions = query.all()
    random.shuffle(questions)
    return questions[:limit]


@router.post("/submit", response_model=QuizResult)
def submit(
    submit_in: QuizSubmit,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if not submit_in.answers:
        raise HTTPException(status_code=400, detail="No answers provided")
    score = 0
    for ans in submit_in.answers:
        q = db.query(QuizQuestion).filter(QuizQuestion.id == ans.question_id).first()
        if q and q.correct_option == ans.selected_option:
            score += 1
    total = len(submit_in.answers)
    percentage = round((score / total) * 100, 1)
    attempt = QuizAttempt(
        user_id=current_user.id,
        category=submit_in.category,
        difficulty=submit_in.difficulty,
        score=score,
        total_questions=total,
        percentage=percentage,
    )
    db.add(attempt)
    db.commit()
    return QuizResult(
        score=score,
        total_questions=total,
        percentage=percentage,
        category=submit_in.category,
        difficulty=submit_in.difficulty,
    )


@router.get("/history", response_model=list[dict])
def history(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == current_user.id)
        .order_by(QuizAttempt.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": a.id,
            "category": a.category,
            "difficulty": a.difficulty,
            "score": a.score,
            "total_questions": a.total_questions,
            "percentage": a.percentage,
            "created_at": a.created_at.isoformat(),
        }
        for a in attempts
    ]
