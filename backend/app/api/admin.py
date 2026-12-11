from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.db.database import get_db
from app.core.dependencies import require_admin
from app.models import User, Role, AwarenessCampaign, Article, QuizQuestion, Food
from app.schemas import UserAdminOut, CampaignOut, CampaignCreate, ArticleCreate, ArticleOut

router = APIRouter()


@router.get("/users", response_model=list[UserAdminOut])
def admin_users(db: Session = Depends(get_db), admin_user=Depends(require_admin)):
    users = db.query(User).options(joinedload(User.role)).all()
    return [
        UserAdminOut(
            id=u.id,
            email=u.email,
            username=u.username,
            full_name=u.full_name,
            is_active=u.is_active,
            is_verified=u.is_verified,
            role=u.role.name if u.role else "user",
            created_at=u.created_at,
        )
        for u in users
    ]


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db), admin_user=Depends(require_admin)):
    return {
        "users": db.query(User).count(),
        "articles": db.query(Article).count(),
        "campaigns": db.query(AwarenessCampaign).count(),
        "foods": db.query(Food).count(),
    }


@router.patch("/users/{user_id}/role", status_code=204)
def set_user_role(
    user_id: int,
    role_name: str,
    db: Session = Depends(get_db),
    admin_user=Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    role = db.query(Role).filter(Role.name == role_name).first()
    if not role:
        raise HTTPException(status_code=400, detail="Invalid role")
    user.role_id = role.id
    db.commit()
    return None


@router.patch("/users/{user_id}/active", status_code=204)
def set_user_active(
    user_id: int,
    is_active: bool,
    db: Session = Depends(get_db),
    admin_user=Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = is_active
    db.commit()
    return None


@router.get("/campaigns", response_model=list[CampaignOut])
def list_campaigns(db: Session = Depends(get_db), admin_user=Depends(require_admin)):
    return db.query(AwarenessCampaign).order_by(AwarenessCampaign.created_at.desc()).all()


@router.post("/campaigns", response_model=CampaignOut, status_code=201)
def create_campaign(
    campaign_in: CampaignCreate,
    db: Session = Depends(get_db),
    admin_user=Depends(require_admin),
):
    campaign = AwarenessCampaign(**campaign_in.model_dump())
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign
