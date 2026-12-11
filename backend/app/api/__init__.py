from fastapi import APIRouter

from app.api import auth, foods, articles, calculators, ai, meals, quiz, habits, users, feedback, admin

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(foods.router, prefix="/foods", tags=["foods"])
api_router.include_router(articles.router, prefix="/articles", tags=["articles"])
api_router.include_router(calculators.router, prefix="/calculators", tags=["calculators"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
api_router.include_router(meals.router, prefix="/meals", tags=["meals"])
api_router.include_router(quiz.router, prefix="/quiz", tags=["quiz"])
api_router.include_router(habits.router, prefix="/habits", tags=["habits"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(feedback.router, prefix="/feedback", tags=["feedback"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
