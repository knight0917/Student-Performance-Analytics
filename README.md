# Student Performance Analytics Platform (Transition Mode)

## Overview

A privacy-first analytics tool for instructors to upload class performance data and receive regression-based grade predictions.

**Key Features:**

- **Privacy:** Data is treated as transient (mocked 30-day retention).
- **Analysis:** Scikit-Learn regression on "Study Hours" vs "Grades".
- **Confidence:** UI displays R² scores to manage user expectations.

## Project Structure

- `backend/`: FastAPI + SQLAlchemy + Pandas/Scikit-Learn.
- `frontend/`: Next.js 14 + TypeScript + Vanilla CSS Modules.

## Quick Start ADL (Algorithm Definition Language)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn backend.main:app --reload
```

API will run at `http://localhost:8000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Dashboard will run at `http://localhost:3000`.

### 3. Usage

1. Open `http://localhost:3000`.
2. Upload a CSV with headers: `student_id`, `study_hours`, `attendance_pct`, `current_grade`.
3. View the regression confidence score and sample predictions.

## Architecture Notes

- **Database:** Uses SQLite by default for local dev (`sql_app.db`). Set `DATABASE_URL` env var for PostgreSQL.
- **ML Pipeline:** Currently runs synchronous OLS regression. For datasets >10k rows, this should move to a Celery worker.
