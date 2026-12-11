from sqlalchemy import String, Text, Integer, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class Category(Base, TimestampMixin):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    parent_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("categories.id"), nullable=True)

    children: Mapped[list["Category"]] = relationship(back_populates="parent")
    parent: Mapped["Category | None"] = relationship(back_populates="children", remote_side=[id])

    articles: Mapped[list["Article"]] = relationship(back_populates="category")
    foods: Mapped[list["Food"]] = relationship(back_populates="category")


class Article(Base, TimestampMixin):
    __tablename__ = "articles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    category_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("categories.id"), nullable=True)
    author_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)
    reference: Mapped[str | None] = mapped_column(String(500), nullable=True)
    last_reviewed_at: Mapped[str | None] = mapped_column(String(50), nullable=True)

    category: Mapped["Category | None"] = relationship(back_populates="articles")
    author: Mapped["User | None"] = relationship()


class Food(Base, TimestampMixin):
    __tablename__ = "foods"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    name_kn: Mapped[str | None] = mapped_column(String(200), nullable=True)
    name_hi: Mapped[str | None] = mapped_column(String(200), nullable=True)
    category_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("categories.id"), nullable=True)
    serving_size: Mapped[str] = mapped_column(String(100), nullable=False)  # e.g. "100 g"
    serving_amount_g: Mapped[float] = mapped_column(nullable=False)  # grams per serving
    calories: Mapped[float] = mapped_column(nullable=False)
    protein_g: Mapped[float] = mapped_column(nullable=False)
    carbs_g: Mapped[float] = mapped_column(nullable=False)
    fat_g: Mapped[float] = mapped_column(nullable=False)
    fibre_g: Mapped[float] = mapped_column(nullable=False)
    sugar_g: Mapped[float] = mapped_column(nullable=False)
    sodium_mg: Mapped[float] = mapped_column(nullable=False)
    calcium_mg: Mapped[float] = mapped_column(nullable=False)
    iron_mg: Mapped[float] = mapped_column(nullable=False)
    potassium_mg: Mapped[float] = mapped_column(nullable=False)
    vitamin_c_mg: Mapped[float] = mapped_column(nullable=False)
    is_vegetarian: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    source: Mapped[str] = mapped_column(String(255), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    category: Mapped["Category | None"] = relationship(back_populates="foods")
    nutrients: Mapped[list["FoodNutrient"]] = relationship(back_populates="food", cascade="all, delete-orphan")


class FoodNutrient(Base, TimestampMixin):
    __tablename__ = "food_nutrients"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    food_id: Mapped[int] = mapped_column(Integer, ForeignKey("foods.id"), nullable=False)
    nutrient_name: Mapped[str] = mapped_column(String(100), nullable=False)
    amount: Mapped[float] = mapped_column(nullable=False)
    unit: Mapped[str] = mapped_column(String(20), nullable=False)
    percent_daily_value: Mapped[float | None] = mapped_column(nullable=True)

    food: Mapped["Food"] = relationship(back_populates="nutrients")
