from dataclasses import dataclass


@dataclass
class BMIResult:
    bmi: float
    category: str
    description: str


def calculate_bmi(weight_kg: float, height_cm: float) -> BMIResult:
    if weight_kg <= 0 or height_cm <= 0:
        raise ValueError("Weight and height must be positive")
    height_m = height_cm / 100.0
    bmi = weight_kg / (height_m ** 2)
    category, description = _bmi_category(bmi)
    return BMIResult(round(bmi, 1), category, description)


def _bmi_category(bmi: float) -> tuple[str, str]:
    if bmi < 18.5:
        return "Underweight", "You may be underweight. Consider speaking with a healthcare provider or nutritionist."
    if bmi < 25:
        return "Normal weight", "You have a healthy weight. Maintain balanced nutrition and regular activity."
    if bmi < 30:
        return "Overweight", "You are in the overweight category. Focus on balanced meals and regular physical activity."
    return "Obese", "You are in the obese category. Please consult a qualified healthcare professional for guidance."


@dataclass
class CalorieResult:
    bmr: float
    tdee: float
    formula: str


def estimate_calories(age: int, height_cm: float, weight_kg: float, gender: str, activity_level: str) -> CalorieResult:
    """Mifflin-St Jeor equation for BMR, then activity multiplier for TDEE."""
    if age <= 0 or height_cm <= 0 or weight_kg <= 0:
        raise ValueError("Age, height, and weight must be positive")

    gender = (gender or "male").lower()
    if gender == "female":
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age - 161
    else:
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + 5

    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very_active": 1.9,
    }
    multiplier = multipliers.get(activity_level, 1.2)
    tdee = bmr * multiplier
    return CalorieResult(round(bmr, 1), round(tdee, 1), "Mifflin-St Jeor")


@dataclass
class MacroResult:
    protein_g: float
    carbs_g: float
    fat_g: float
    protein_kcal: float
    carbs_kcal: float
    fat_kcal: float


def calculate_macros(total_calories: float, protein_pct: float = 15, carbs_pct: float = 55, fat_pct: float = 30) -> MacroResult:
    """Distribute calories into macros. Default: 15% protein, 55% carbs, 30% fat."""
    pct_total = protein_pct + carbs_pct + fat_pct
    if abs(pct_total - 100) > 1:
        raise ValueError("Macro percentages must sum to 100")

    protein_kcal = total_calories * (protein_pct / 100)
    carbs_kcal = total_calories * (carbs_pct / 100)
    fat_kcal = total_calories * (fat_pct / 100)

    return MacroResult(
        protein_g=round(protein_kcal / 4, 1),
        carbs_g=round(carbs_kcal / 4, 1),
        fat_g=round(fat_kcal / 9, 1),
        protein_kcal=round(protein_kcal, 1),
        carbs_kcal=round(carbs_kcal, 1),
        fat_kcal=round(fat_kcal, 1),
    )


@dataclass
class WaterResult:
    daily_ml: float
    cups: int


def estimate_water(weight_kg: float, activity_level: str = "moderate", climate: str = "moderate") -> WaterResult:
    """Baseline ~35 ml/kg adjusted for activity and climate."""
    base_ml = weight_kg * 35
    activity_factor = {"sedentary": 1.0, "light": 1.1, "moderate": 1.2, "active": 1.3, "very_active": 1.4}.get(activity_level, 1.2)
    climate_factor = {"cool": 0.95, "moderate": 1.0, "hot": 1.15}.get(climate, 1.0)
    daily_ml = base_ml * activity_factor * climate_factor
    return WaterResult(round(daily_ml), int(round(daily_ml / 250)))
