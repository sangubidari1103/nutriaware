from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from datetime import datetime


# ---------- Auth ----------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None


class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=6)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    activity_level: Optional[str] = None
    dietary_preference: Optional[str] = None
    language: str
    is_active: bool
    role: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    activity_level: Optional[str] = None
    dietary_preference: Optional[str] = None
    language: Optional[str] = None


# ---------- Categories ----------
class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: Optional[str] = None
    parent_id: Optional[int] = None


# ---------- Articles ----------
class ArticleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    slug: str
    summary: Optional[str] = None
    content: str
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    language: str
    is_published: bool
    is_featured: bool
    reference: Optional[str] = None
    last_reviewed_at: Optional[str] = None
    created_at: datetime


class ArticleCreate(BaseModel):
    title: str
    slug: str
    summary: Optional[str] = None
    content: str
    category_id: Optional[int] = None
    language: str = "en"
    is_published: bool = False
    is_featured: bool = False
    reference: Optional[str] = None
    last_reviewed_at: Optional[str] = None


class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    category_id: Optional[int] = None
    language: Optional[str] = None
    is_published: Optional[bool] = None
    is_featured: Optional[bool] = None
    reference: Optional[str] = None
    last_reviewed_at: Optional[str] = None


# ---------- Foods ----------
class FoodOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    name_kn: Optional[str] = None
    name_hi: Optional[str] = None
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    serving_size: str
    serving_amount_g: float
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fibre_g: float
    sugar_g: float
    sodium_mg: float
    calcium_mg: float
    iron_mg: float
    potassium_mg: float
    vitamin_c_mg: float
    is_vegetarian: bool
    is_verified: bool
    source: str
    notes: Optional[str] = None


class FoodSearchParams(BaseModel):
    q: Optional[str] = None
    category: Optional[str] = None
    vegetarian: Optional[bool] = None
    limit: int = 50
    offset: int = 0


# ---------- Meal Plans ----------
class MealEntryCreate(BaseModel):
    meal_type: str
    food_id: int
    quantity_g: float


class MealPlanCreate(BaseModel):
    name: str
    date: str
    dietary_preference: str
    entries: List[MealEntryCreate] = []


class MealEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meal_type: str
    food_id: int
    quantity_g: float
    food_name: Optional[str] = None
    calories: Optional[float] = None


class MealPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    date: str
    dietary_preference: str
    total_calories: float
    total_protein_g: float
    total_carbs_g: float
    total_fat_g: float
    entries: List[MealEntryOut] = []


# ---------- Quiz ----------
class QuizQuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: str
    difficulty: str
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    explanation: str


class QuizSubmitAnswer(BaseModel):
    question_id: int
    selected_option: str


class QuizSubmit(BaseModel):
    category: str
    difficulty: str
    answers: List[QuizSubmitAnswer]


class QuizResult(BaseModel):
    score: int
    total_questions: int
    percentage: float
    category: str
    difficulty: str


# ---------- Habits / Hydration ----------
class HabitCreate(BaseModel):
    habit_type: str
    date: str
    value: float
    unit: str
    completed: bool = False


class HabitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    habit_type: str
    date: str
    value: float
    unit: str
    completed: bool


class HydrationCreate(BaseModel):
    date: str
    amount_ml: float


class HydrationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: str
    amount_ml: float


# ---------- Saved Articles ----------
class SavedArticleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    article_id: int
    article_title: Optional[str] = None


# ---------- AI Chat ----------
class ChatMessageIn(BaseModel):
    message: str
    conversation_id: Optional[int] = None


class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str


class ConversationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime


# ---------- Feedback ----------
class FeedbackCreate(BaseModel):
    name: str
    email: EmailStr
    message: str
    rating: Optional[int] = Field(default=None, ge=1, le=5)


class FeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    message: str
    rating: Optional[int] = None
    created_at: datetime


# ---------- Admin ----------
class UserAdminOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    is_active: bool
    is_verified: bool
    role: str
    created_at: datetime


class CampaignOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    image_url: Optional[str] = None
    is_published: bool
    language: str
    created_at: datetime


class CampaignCreate(BaseModel):
    title: str
    description: str
    image_url: Optional[str] = None
    is_published: bool = False
    language: str = "en"
