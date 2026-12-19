# Learnify — Interactive Board-Exam Practice Platform

A full-stack interactive practice platform for CBSE Class 10 & Class 12 board exams (Accountancy, English Core 301, Mathematics 041, and Class 10 Science), built with **React + Vite**, **FastAPI**, and **MySQL**.

---

## Tech Stack
- **Frontend:** React, Vite, `@dnd-kit/core`, `katex`
- **Backend:** FastAPI, SQLAlchemy ORM, PyMySQL, PyJWT, `passlib[bcrypt]`
- **Database:** MySQL (`learnif` — 9 tables)

---

## Project Structure
```text
learnify/
├── backend/
│   ├── app/
│   │   ├── core/        # config.py, database.py
│   │   ├── models/      # SQLAlchemy ORM models
│   │   ├── routers/     # auth.py, questions.py, attempts.py
│   │   ├── schemas/     # Pydantic schemas
│   │   └── services/    # question_service.py, grading_service.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/  # AnswerTable, McqWorkspace, QuestionNavigator, QuestionPanel, etc.
│   │   ├── pages/       # AuthPage, DashboardPage, PracticePage, ScorePage
│   │   └── utils/       # renderMarkdownText.jsx (KaTeX + Markdown)
│   └── package.json
└── database/            # SQL scripts & schemas
```

---

## Setup Instructions

### 1. Database (MySQL)
1. Create a MySQL database named `learnif`:
   ```sql
   CREATE DATABASE learnif;
   ```
2. Import the schema/seed SQL files from `database/` into `learnif`.

### 2. Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```
Copy `.env.example` to `.env` and update your MySQL credentials and `JWT_SECRET`:
```bash
cp .env.example .env
```
Start the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
