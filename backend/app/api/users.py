from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.db.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models import User, SavedArticle, Article, Role
from app.schemas import UserOut, UserUpdate, SavedArticleOut


def _user_out(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name,
        "age": user.age,
        "gender": user.gender,
        "height_cm": user.height_cm,
        "weight_kg": user.weight_kg,
        "activity_level": user.activity_level,
        "dietary_preference": user.dietary_preference,
        "language": user.language,
        "is_active": user.is_active,
        "role": user.role.name if user.role else "user",
    }


router = APIRouter()


@router.get("/me", response_model=UserOut)
def get_profile(current_user=Depends(get_current_user)):
    return _user_out(current_user)


@router.put("/me", response_model=UserOut)
def update_profile(
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    for field, value in user_in.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return _user_out(current_user)


@router.get("/saved-articles", response_model=list[SavedArticleOut])
def list_saved_articles(
    db: Session = Depends(get_db), current_user=Depends(get_current_user)
):
    saved = (
        db.query(SavedArticle)
        .options(joinedload(SavedArticle.article))
        .filter(SavedArticle.user_id == current_user.id)
        .all()
    )
    result = []
    for s in saved:
        result.append(
            SavedArticleOut(id=s.id, article_id=s.article_id, article_title=s.article.title if s.article else None)
        )
    return result


@router.post("/saved-articles/{article_id}", status_code=201)
def save_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    existing = (
        db.query(SavedArticle)
        .filter(SavedArticle.user_id == current_user.id, SavedArticle.article_id == article_id)
        .first()
    )
    if existing:
        return {"message": "Already saved"}
    db.add(SavedArticle(user_id=current_user.id, article_id=article_id))
    db.commit()
    return {"message": "Saved"}


@router.delete("/saved-articles/{article_id}", status_code=204)
def unsave_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    s = (
        db.query(SavedArticle)
        .filter(SavedArticle.user_id == current_user.id, SavedArticle.article_id == article_id)
        .first()
    )
    if s:
        db.delete(s)
        db.commit()
    return None


@router.get("", response_model=list[dict])
def list_users(db: Session = Depends(get_db), admin_user=Depends(require_admin)):
    users = db.query(User).options(joinedload(User.role)).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "username": u.username,
            "full_name": u.full_name,
            "is_active": u.is_active,
            "is_verified": u.is_verified,
            "role": u.role.name if u.role else "user",
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]
