# NutriAware

**Eat Smart. Live Healthy. Stay Informed.**

A production-ready health and nutrition awareness web application with a focus on Indian food habits, affordable healthy living, and multilingual support (English, Kannada, Hindi).

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide icons, Framer Motion, Recharts, React Router DOM, Axios.

**Backend:** Python FastAPI, Pydantic, SQLAlchemy, SQLite, JWT authentication.

**AI:** NVIDIA Nemotron 3.5 Super VL (OpenAI-compatible API) for chat and vision-based nutrition label analysis.

## Project Structure

```
nutrition/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/          # Route modules (auth, foods, articles, calculators, ai, meals, quiz, habits, users, feedback, admin)
│   │   ├── core/         # config, security, dependencies
│   │   ├── db/           # database, seed, init_db
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   └── main.py       # FastAPI app
│   ├── tests/            # pytest tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/             # React frontend
│   ├── src/
│   │   ├── api/          # Axios client
│   │   ├── components/ui/# shadcn/ui primitives
│   │   ├── components/layout/  # Navbar, Footer
│   │   ├── contexts/     # AuthContext
│   │   ├── i18n.ts       # translations (en/kn/hi)
│   │   ├── pages/        # all 20 pages
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## Quick Start

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
# Edit .env and set NVIDIA_API_KEY if you want AI features
python -m uvicorn app.main:app --reload --port 8000
```

Backend runs at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

Default admin: `admin@nutriaware.in` / `Admin@123`

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build
npm run preview  # preview production build
npm run typecheck# TypeScript check
```

### 3. Run Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pytest tests/ -v
```

## Environment Variables

Create `backend/.env` from `.env.example`. Key variables:

| Variable | Description |
|----------|-------------|
| `NVIDIA_API_KEY` | NVIDIA Nemotron API key (required for AI chat & label scanner) |
| `NVIDIA_MODEL` | Model name (default: `nvidia/nemotron-3.5-super-vl-120b-a12b`) |
| `SECRET_KEY` | JWT signing key (change in production) |
| `DATABASE_URL` | SQLite path (default: `sqlite:///./nutriaware.db`) |
| `CORS_ORIGINS` | Allowed frontend origins |

If `NVIDIA_API_KEY` is not set, AI features gracefully degrade with a clear message.

## Features

- **Home:** Hero, daily tip, search, categories, featured articles/foods, calculators, AI assistant, quiz, newsletter.
- **About:** Mission, evidence-based approach, multilingual support.
- **Auth:** Register/Login with password hashing, JWT sessions, profile edit.
- **Nutrition Library:** Macronutrients & micronutrients articles with references.
- **Food Database:** 20+ Indian foods with per-serving nutrition (ICMR/NIN-based estimates), category/veg filters, detail pages.
- **Food Comparison:** Side-by-side nutrient comparison.
- **Calculators:** BMI, daily calories (Mifflin-St Jeor), macros, water intake.
- **Meal Planner:** Breakfast/lunch/snack/dinner, veg/non-veg, save plans with totals.
- **AI Nutrition Assistant:** Chat with history, safety disclaimers, markdown responses.
- **Food Label Scanner:** Image upload → AI vision extraction → structured table + high sugar/sodium/sat-fat flags + manual correction.
- **Quiz:** MCQs, difficulty levels, scoring, history.
- **Articles & Blog:** Searchable published articles with references and review dates.
- **Dashboard:** Hydration, habits, quiz, saved articles widgets.
- **Profile:** Editable profile incl. language preference.
- **Contact & Feedback:** Feedback form with rating.
- **Admin Dashboard:** Role-based, manage users, campaigns, articles, foods (protected APIs).
- **i18n:** English / Kannada / Hindi translation keys + language selector.
- **Light/Dark theme:** Toggle with persistence.

## AI Safety

The assistant is an education aid only — it never diagnoses, prescribes, or replaces medical advice. For pregnancy, children, chronic disease, or eating disorders, users are directed to qualified professionals. API keys are never exposed to the frontend.

## Database

SQLite (`nutriaware.db`) is created on startup with seed data (roles, admin user, food database, quiz questions, articles). Migrations via Alembic.

## License

Internal project — NutriAware.
