from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services import calculators

router = APIRouter()


class BMIRequest(BaseModel):
    weight_kg: float = Field(gt=0)
    height_cm: float = Field(gt=0)


class BMIResponse(BaseModel):
    bmi: float
    category: str
    description: str


class CalorieRequest(BaseModel):
    age: int = Field(gt=0)
    height_cm: float = Field(gt=0)
    weight_kg: float = Field(gt=0)
    gender: str = "male"
    activity_level: str = "moderate"


class CalorieResponse(BaseModel):
    bmr: float
    tdee: float
    formula: str


class MacroRequest(BaseModel):
    total_calories: float = Field(gt=0)
    protein_pct: float = 15
    carbs_pct: float = 55
    fat_pct: float = 30


class MacroResponse(BaseModel):
    protein_g: float
    carbs_g: float
    fat_g: float
    protein_kcal: float
    carbs_kcal: float
    fat_kcal: float


class WaterRequest(BaseModel):
    weight_kg: float = Field(gt=0)
    activity_level: str = "moderate"
    climate: str = "moderate"


class WaterResponse(BaseModel):
    daily_ml: int
    cups: int


@router.post("/bmi", response_model=BMIResponse)
def bmi(req: BMIRequest):
    result = calculators.calculate_bmi(req.weight_kg, req.height_cm)
    return BMIResponse(bmi=result.bmi, category=result.category, description=result.description)


@router.post("/calories", response_model=CalorieResponse)
def calories(req: CalorieRequest):
    result = calculators.estimate_calories(
        req.age, req.height_cm, req.weight_kg, req.gender, req.activity_level
    )
    return CalorieResponse(bmr=result.bmr, tdee=result.tdee, formula=result.formula)


@router.post("/macros", response_model=MacroResponse)
def macros(req: MacroRequest):
    result = calculators.calculate_macros(
        req.total_calories, req.protein_pct, req.carbs_pct, req.fat_pct
    )
    return MacroResponse(
        protein_g=result.protein_g,
        carbs_g=result.carbs_g,
        fat_g=result.fat_g,
        protein_kcal=result.protein_kcal,
        carbs_kcal=result.carbs_kcal,
        fat_kcal=result.fat_kcal,
    )


@router.post("/water", response_model=WaterResponse)
def water(req: WaterRequest):
    result = calculators.estimate_water(req.weight_kg, req.activity_level, req.climate)
    return WaterResponse(daily_ml=result.daily_ml, cups=result.cups)
