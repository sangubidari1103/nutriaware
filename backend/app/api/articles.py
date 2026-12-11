from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.db.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models import Article, Category, User
from app.schemas import ArticleOut, ArticleCreate, ArticleUpdate

router = APIRouter()


@router.get("", response_model=list[ArticleOut])
def list_articles(
    featured: bool | None = Query(None),
    category: str | None = Query(None),
    language: str = Query("en"),
    limit: int = Query(50, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Article).options(joinedload(Article.category)).filter(Article.is_published == True)  # noqa: E712
    if featured is not None:
        query = query.filter(Article.is_featured == featured)
    if category:
        query = query.join(Category).filter(Category.slug == category)
    if language:
        query = query.filter(Article.language == language)
    articles = query.order_by(Article.created_at.desc()).offset(offset).limit(limit).all()
    return articles


@router.get("/{slug}", response_model=ArticleOut)
def get_article(slug: str, db: Session = Depends(get_db)):
    article = db.query(Article).options(joinedload(Article.category)).filter(Article.slug == slug).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.post("", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def create_article(
    article_in: ArticleCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    article = Article(**article_in.model_dump())
    db.add(article)
    db.commit()
    db.refresh(article)
    return article


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(
    article_id: int,
    article_in: ArticleUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    for field, value in article_in.model_dump(exclude_unset=True).items():
        setattr(article, field, value)
    db.commit()
    db.refresh(article)
    return article
