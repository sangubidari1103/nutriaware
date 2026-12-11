from app.db.database import SessionLocal, engine
from app.models import Base
from app.db.seed import init_db, seed_content, seed_quiz, seed_articles


def init() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        init_db(db)
        seed_content(db)
        seed_quiz(db)
        seed_articles(db)
    finally:
        db.close()
