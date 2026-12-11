from sqlalchemy.orm import Session

from app.db.database import SessionLocal, engine, Base
from app.models import *
from app.core.security import hash_password


def init_db(db: Session) -> None:
    # Create roles
    admin_role = db.query(Role).filter(Role.name == "admin").first()
    if not admin_role:
        admin_role = Role(name="admin", description="Administrator")
        db.add(admin_role)
        db.flush()

    user_role = db.query(Role).filter(Role.name == "user").first()
    if not user_role:
        user_role = Role(name="user", description="Registered user")
        db.add(user_role)
        db.flush()

    # Default admin user
    admin = db.query(User).filter(User.email == "admin@nutriaware.in").first()
    if not admin:
        admin = User(
            email="admin@nutriaware.in",
            username="admin",
            hashed_password=hash_password("Admin@123"),
            full_name="NutriAware Administrator",
            role_id=admin_role.id,
            is_active=True,
            is_verified=True,
        )
        db.add(admin)

    # Categories
    cat_data = [
        ("macronutrients", "Macronutrients", "Proteins, carbohydrates, fats and fibre", None),
        ("micronutrients", "Micronutrients", "Vitamins and minerals", None),
        ("vitamins", "Vitamins", "Essential vitamins", "micronutrients"),
        ("minerals", "Minerals", "Essential minerals", "micronutrients"),
        ("indian_foods", "Indian Foods", "Traditional Indian foods and dishes", None),
        ("grains", "Grains & Millets", "Rice, wheat, millets and more", "indian_foods"),
        ("dairy", "Dairy", "Milk, curd, paneer", "indian_foods"),
        ("proteins", "Protein Foods", "Dal, paneer, eggs, chicken, fish", "indian_foods"),
        ("fruits_vegetables", "Fruits & Vegetables", "Seasonal Indian produce", "indian_foods"),
        ("awareness", "Health Awareness", "Disease and health awareness", None),
    ]
    category_map = {}
    for slug, name, desc, parent_slug in cat_data:
        parent_id = category_map.get(parent_slug) if parent_slug else None
        cat = db.query(Category).filter(Category.slug == slug).first()
        if not cat:
            cat = Category(name=name, slug=slug, description=desc, parent_id=parent_id)
            db.add(cat)
            db.flush()
        category_map[slug] = cat.id

    db.commit()


def seed_content(db: Session) -> None:
    # Foods (per 100 g, indicative values labelled as estimates from food composition references)
    foods = [
        dict(name="Rice (white, cooked)", serving_size="100 g", serving_amount_g=100, calories=130, protein_g=2.7,
             carbs_g=28.2, fat_g=0.3, fibre_g=0.4, sugar_g=0.1, sodium_mg=1, calcium_mg=10, iron_mg=0.2,
             potassium_mg=35, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Chapati (whole wheat)", serving_size="1 piece (40 g)", serving_amount_g=40, calories=120, protein_g=4.0,
             carbs_g=18.0, fat_g=3.5, fibre_g=3.0, sugar_g=0.5, sodium_mg=150, calcium_mg=20, iron_mg=1.2,
             potassium_mg=80, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Ragi (finger millet, cooked)", serving_size="100 g", serving_amount_g=100, calories=110, protein_g=3.5,
             carbs_g=22.0, fat_g=1.5, fibre_g=8.0, sugar_g=0.5, sodium_mg=5, calcium_mg=350, iron_mg=4.0,
             potassium_mg=150, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Idli", serving_size="1 piece (30 g)", serving_amount_g=30, calories=50, protein_g=2.0,
             carbs_g=9.0, fat_g=0.5, fibre_g=0.8, sugar_g=0.3, sodium_mg=120, calcium_mg=30, iron_mg=0.5,
             potassium_mg=40, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Dosa (plain)", serving_size="1 piece (60 g)", serving_amount_g=60, calories=110, protein_g=3.0,
             carbs_g=18.0, fat_g=3.0, fibre_g=1.5, sugar_g=0.5, sodium_mg=200, calcium_mg=20, iron_mg=0.8,
             potassium_mg=70, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Poha (flattened rice)", serving_size="100 g", serving_amount_g=100, calories=150, protein_g=2.5,
             carbs_g=32.0, fat_g=1.0, fibre_g=1.5, sugar_g=0.5, sodium_mg=10, calcium_mg=10, iron_mg=1.0,
             potassium_mg=50, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Upma (semolina)", serving_size="100 g", serving_amount_g=100, calories=180, protein_g=3.5,
             carbs_g=30.0, fat_g=4.5, fibre_g=2.0, sugar_g=0.5, sodium_mg=300, calcium_mg=15, iron_mg=0.8,
             potassium_mg=60, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Dal (lentils, cooked)", serving_size="100 g", serving_amount_g=100, calories=115, protein_g=8.0,
             carbs_g=19.0, fat_g=0.5, fibre_g=7.0, sugar_g=1.0, sodium_mg=100, calcium_mg=30, iron_mg=2.5,
             potassium_mg=300, vitamin_c_mg=1, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Rajma (kidney beans, cooked)", serving_size="100 g", serving_amount_g=100, calories=125, protein_g=8.5,
             carbs_g=22.0, fat_g=0.5, fibre_g=6.5, sugar_g=1.0, sodium_mg=5, calcium_mg=40, iron_mg=2.8,
             potassium_mg=350, vitamin_c_mg=1, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Chickpeas (cooked)", serving_size="100 g", serving_amount_g=100, calories=165, protein_g=9.0,
             carbs_g=27.0, fat_g=2.5, fibre_g=7.5, sugar_g=4.0, sodium_mg=8, calcium_mg=50, iron_mg=2.9,
             potassium_mg=290, vitamin_c_mg=1, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Paneer", serving_size="100 g", serving_amount_g=100, calories=265, protein_g=18.0,
             carbs_g=4.0, fat_g=20.0, fibre_g=0.0, sugar_g=3.0, sodium_mg=400, calcium_mg=450, iron_mg=0.2,
             potassium_mg=100, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Milk (cow, toned)", serving_size="100 ml", serving_amount_g=100, calories=60, protein_g=3.2,
             carbs_g=4.8, fat_g=3.0, fibre_g=0.0, sugar_g=4.8, sodium_mg=45, calcium_mg=120, iron_mg=0.05,
             potassium_mg=140, vitamin_c_mg=1, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Curd (dahi)", serving_size="100 g", serving_amount_g=100, calories=60, protein_g=3.5,
             carbs_g=4.5, fat_g=3.0, fibre_g=0.0, sugar_g=4.5, sodium_mg=70, calcium_mg=120, iron_mg=0.1,
             potassium_mg=130, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Egg (boiled)", serving_size="1 egg (50 g)", serving_amount_g=50, calories=70, protein_g=6.0,
             carbs_g=0.6, fat_g=5.0, fibre_g=0.0, sugar_g=0.0, sodium_mg=65, calcium_mg=25, iron_mg=0.8,
             potassium_mg=60, vitamin_c_mg=0, is_vegetarian=False, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Chicken (curry, cooked)", serving_size="100 g", serving_amount_g=100, calories=220, protein_g=25.0,
             carbs_g=5.0, fat_g=12.0, fibre_g=0.5, sugar_g=1.0, sodium_mg=400, calcium_mg=15, iron_mg=1.2,
             potassium_mg=220, vitamin_c_mg=2, is_vegetarian=False, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Fish (curry, cooked)", serving_size="100 g", serving_amount_g=100, calories=150, protein_g=22.0,
             carbs_g=4.0, fat_g=6.0, fibre_g=0.5, sugar_g=0.5, sodium_mg=350, calcium_mg=20, iron_mg=0.8,
             potassium_mg=300, vitamin_c_mg=1, is_vegetarian=False, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Banana", serving_size="1 medium (100 g)", serving_amount_g=100, calories=90, protein_g=1.2,
             carbs_g=23.0, fat_g=0.3, fibre_g=2.6, sugar_g=12.0, sodium_mg=1, calcium_mg=5, iron_mg=0.3,
             potassium_mg=358, vitamin_c_mg=9, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Mango", serving_size="100 g", serving_amount_g=100, calories=60, protein_g=0.8,
             carbs_g=15.0, fat_g=0.4, fibre_g=1.6, sugar_g=14.0, sodium_mg=1, calcium_mg=10, iron_mg=0.1,
             potassium_mg=170, vitamin_c_mg=28, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Spinach (palak, cooked)", serving_size="100 g", serving_amount_g=100, calories=25, protein_g=2.5,
             carbs_g=3.5, fat_g=0.5, fibre_g=2.2, sugar_g=0.5, sodium_mg=70, calcium_mg=100, iron_mg=2.7,
             potassium_mg=500, vitamin_c_mg=10, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
        dict(name="Almonds", serving_size="100 g", serving_amount_g=100, calories=600, protein_g=21.0,
             carbs_g=15.0, fat_g=50.0, fibre_g=12.0, sugar_g=4.0, sodium_mg=1, calcium_mg=270, iron_mg=4.0,
             potassium_mg=700, vitamin_c_mg=0, is_vegetarian=True, source="ICMR/NIN food composition tables (estimate)"),
    ]

    grains = db.query(Category).filter(Category.slug == "grains").first()
    dairy = db.query(Category).filter(Category.slug == "dairy").first()
    proteins_cat = db.query(Category).filter(Category.slug == "proteins").first()
    fv = db.query(Category).filter(Category.slug == "fruits_vegetables").first()

    cat_map = {
        "Rice (white, cooked)": grains,
        "Chapati (whole wheat)": grains,
        "Ragi (finger millet, cooked)": grains,
        "Idli": grains,
        "Dosa (plain)": grains,
        "Poha (flattened rice)": grains,
        "Upma (semolina)": grains,
        "Dal (lentils, cooked)": proteins_cat,
        "Rajma (kidney beans, cooked)": proteins_cat,
        "Chickpeas (cooked)": proteins_cat,
        "Paneer": dairy,
        "Milk (cow, toned)": dairy,
        "Curd (dahi)": dairy,
        "Egg (boiled)": proteins_cat,
        "Chicken (curry, cooked)": proteins_cat,
        "Fish (curry, cooked)": proteins_cat,
        "Banana": fv,
        "Mango": fv,
        "Spinach (palak, cooked)": fv,
        "Almonds": fv,
    }

    for f in foods:
        existing = db.query(Food).filter(Food.name == f["name"]).first()
        if not existing:
            food = Food(**f, category_id=cat_map[f["name"]].id if cat_map.get(f["name"]) else None, is_verified=True)
            db.add(food)

    db.commit()


def seed_quiz(db: Session) -> None:
    questions = [
        dict(category="macronutrients", difficulty="easy",
             question="Which nutrient is the body's primary source of energy?",
             option_a="Protein", option_b="Carbohydrates", option_c="Fat", option_d="Vitamins",
             correct_option="B", explanation="Carbohydrates are the body's preferred and primary source of energy.",
             language="en"),
        dict(category="macronutrients", difficulty="easy",
             question="Which nutrient helps build and repair body tissues?",
             option_a="Carbohydrates", option_b="Protein", option_c="Fat", option_d="Fibre",
             correct_option="B", explanation="Protein provides amino acids needed to build and repair muscles and tissues.",
             language="en"),
        dict(category="micronutrients", difficulty="easy",
             question="Which mineral is essential for strong bones and teeth?",
             option_a="Iron", option_b="Calcium", option_c="Zinc", option_d="Iodine",
             correct_option="B", explanation="Calcium is the main mineral in bones and teeth.",
             language="en"),
        dict(category="indian_foods", difficulty="easy",
             question="Which of these is a fermented South Indian breakfast dish?",
             option_a="Poha", option_b="Idli", option_c="Chapati", option_d="Upma",
             correct_option="B", explanation="Idli is made from fermented rice and urad dal batter and is steamed.",
             language="en"),
        dict(category="micronutrients", difficulty="medium",
             question="Vitamin C helps the body absorb which mineral?",
             option_a="Calcium", option_b="Iron", option_c="Zinc", option_d="Iodine",
             correct_option="B", explanation="Vitamin C enhances absorption of non-heme iron from plant foods.",
             language="en"),
        dict(category="awareness", difficulty="medium",
             question="Which condition is commonly associated with iron deficiency?",
             option_a="Scurvy", option_b="Anaemia", option_c="Rickets", option_d="Goitre",
             correct_option="B", explanation="Iron deficiency reduces haemoglobin, leading to iron-deficiency anaemia.",
             language="en"),
        dict(category="macronutrients", difficulty="medium",
             question="Which Indian food is especially rich in calcium?",
             option_a="Rice", option_b="Ragi", option_c="Poha", option_d="Idli",
             correct_option="B", explanation="Ragi (finger millet) is one of the richest plant sources of calcium.",
             language="en"),
        dict(category="awareness", difficulty="hard",
             question="What is the recommended minimum daily water intake benchmark per kg of body weight used in general guidance?",
             option_a="15 ml/kg", option_b="35 ml/kg", option_c="60 ml/kg", option_d="100 ml/kg",
             correct_option="B", explanation="A common general benchmark is around 35 ml of water per kg of body weight per day, adjusted for activity and climate.",
             language="en"),
    ]
    for q in questions:
        existing = db.query(QuizQuestion).filter(QuizQuestion.question == q["question"]).first()
        if not existing:
            db.add(QuizQuestion(**q))
    db.commit()


def seed_articles(db: Session) -> None:
    articles = [
        dict(title="Understanding Proteins", slug="understanding-proteins",
             summary="Proteins are the building blocks of the body.",
             content="Proteins are made up of amino acids and are essential for growth, repair, and immunity. Good Indian sources include dal, paneer, curd, eggs, chicken, and fish.",
             category_name="macronutrients", language="en", is_published=True, is_featured=True,
             reference="ICMR dietary guidelines", last_reviewed_at="2024-01-01"),
        dict(title="Carbohydrates and Energy", slug="carbohydrates-and-energy",
             summary="Carbohydrates fuel your daily activities.",
             content="Carbohydrates are the body's main energy source. Choose whole grains like brown rice, whole wheat chapati, millets, and oats over refined sugars.",
             category_name="macronutrients", language="en", is_published=True,
             reference="NIN, ICMR", last_reviewed_at="2024-01-01"),
        dict(title="Healthy Fats in the Indian Diet", slug="healthy-fats-indian-diet",
             summary="Not all fats are bad. Learn about healthy fats.",
             content="Use mustard, groundnut, sesame, or coconut oil in moderation. Include nuts and seeds. Limit trans fats found in fried snacks and vanaspati.",
             category_name="macronutrients", language="en", is_published=True,
             reference="WHO healthy diet", last_reviewed_at="2024-01-01"),
        dict(title="Iron Deficiency and Anaemia", slug="iron-deficiency-anaemia",
             summary="Iron deficiency is common in India, especially among women and children.",
             content="Include iron-rich foods like ragi, spinach, dates, jaggery, and lentils. Pair with vitamin C sources like lemon or amla for better absorption.",
             category_name="minerals", language="en", is_published=True, is_featured=True,
             reference="WHO, NFHS", last_reviewed_at="2024-01-01"),
        dict(title="Calcium for Strong Bones", slug="calcium-strong-bones",
             summary="Calcium builds strong bones and teeth.",
             content="Dairy products like milk, curd, and paneer are good sources. Ragi and sesame seeds are plant-based options.",
             category_name="minerals", language="en", is_published=True,
             reference="ICMR, NIN", last_reviewed_at="2024-01-01"),
    ]
    cat_by_name = {c.name: c for c in db.query(Category).all()}
    for a in articles:
        existing = db.query(Article).filter(Article.slug == a["slug"]).first()
        if not existing:
            cat = cat_by_name.get(a.pop("category_name"))
            db.add(Article(**a, category_id=cat.id if cat else None))
    db.commit()


def seed_all(db: Session) -> None:
    init_db(db)
    seed_content(db)
    seed_quiz(db)
    seed_articles(db)


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_all(db)
        print("Database seeded successfully")
    finally:
        db.close()
