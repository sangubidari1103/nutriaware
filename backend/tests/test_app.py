import json
import base64
import time
import random
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

UNIQUE = f"{int(time.time() * 1000)}_{random.randint(1000, 9999)}"
_cached_token = None


def get_token():
    global _cached_token
    if _cached_token is None:
        email = f"test{UNIQUE}@example.com"
        client.post("/api/v1/auth/register", json={
            "email": email, "username": f"tester{UNIQUE}", "password": "password123", "full_name": "Test User"
        })
        r = client.post("/api/v1/auth/login", json={"email": email, "password": "password123"})
        assert r.status_code == 200, r.text
        _cached_token = r.json()["access_token"]
    return _cached_token


def test_health():
    r = client.get("/health")
    assert r.status_code == 200


def test_register_and_login():
    token = get_token()
    assert token is not None


def test_me():
    token = get_token()
    r = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200, r.text
    assert r.json()["email"].endswith("@example.com")


def test_foods():
    r = client.get("/api/v1/foods/")
    assert r.status_code == 200, r.text
    assert len(r.json()) > 0
    r = client.get("/api/v1/foods/categories")
    assert r.status_code == 200


def test_food_detail():
    r = client.get("/api/v1/foods/")
    foods = r.json()
    fid = foods[0]["id"]
    r = client.get(f"/api/v1/foods/{fid}")
    assert r.status_code == 200


def test_calculators():
    r = client.post("/api/v1/calculators/bmi", json={"weight_kg": 70, "height_cm": 175})
    assert r.status_code == 200
    data = r.json()
    assert "bmi" in data and "category" in data

    r = client.post("/api/v1/calculators/calories", json={"age": 25, "height_cm": 175, "weight_kg": 70})
    assert r.status_code == 200

    r = client.post("/api/v1/calculators/macros", json={"total_calories": 2000})
    assert r.status_code == 200

    r = client.post("/api/v1/calculators/water", json={"weight_kg": 70})
    assert r.status_code == 200


def test_articles():
    r = client.get("/api/v1/articles/")
    assert r.status_code == 200


def test_quiz():
    r = client.get("/api/v1/quiz/questions?limit=5")
    assert r.status_code == 200
    qs = r.json()
    assert len(qs) > 0
    answers = [{"question_id": q["id"], "selected_option": "A"} for q in qs]
    r = client.post("/api/v1/quiz/submit", json={
        "category": "macronutrients", "difficulty": "easy", "answers": answers
    }, headers={"Authorization": f"Bearer {get_token()}"})
    assert r.status_code == 200
    assert "score" in r.json() and "percentage" in r.json()


def test_habits():
    token = get_token()
    headers = {"Authorization": f"Bearer {token}"}
    r = client.post("/api/v1/habits/habits", json={
        "habit_type": "water", "date": "2024-01-01", "value": 2000, "unit": "ml", "completed": True
    }, headers=headers)
    assert r.status_code in (200, 201), r.text
    r = client.get("/api/v1/habits/habits", headers=headers)
    assert r.status_code == 200


def test_meal_plan():
    token = get_token()
    headers = {"Authorization": f"Bearer {token}"}
    r = client.get("/api/v1/foods/")
    food = r.json()[0]
    r = client.post("/api/v1/meals/", json={
        "name": "Test Day", "date": "2024-01-01", "dietary_preference": "vegetarian",
        "entries": [{"meal_type": "breakfast", "food_id": food["id"], "quantity_g": 100}]
    }, headers=headers)
    assert r.status_code in (200, 201), r.text
    plan = r.json()
    r = client.get(f"/api/v1/meals/{plan['id']}", headers=headers)
    assert r.status_code == 200


def test_ai_chat_unavailable(monkeypatch):
    from app.services.ai_service import ai_service
    monkeypatch.setattr(ai_service, "api_key", "")
    token = get_token()
    headers = {"Authorization": f"Bearer {token}"}
    r = client.post("/api/v1/ai/chat", json={"message": "What is protein?"}, headers=headers)
    assert r.status_code == 503


def test_label_scan_unavailable(monkeypatch):
    from app.services.ai_service import ai_service
    monkeypatch.setattr(ai_service, "api_key", "")
    token = get_token()
    headers = {"Authorization": f"Bearer {token}"}
    img = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
    r = client.post("/api/v1/ai/label-scan", files={"file": ("x.png", img, "image/png")}, headers=headers)
    assert r.status_code == 200
    assert r.json()["available"] is False
