# HABITRACKER

Build Better Habits. Become Your Best Self.

A full-stack habit tracker: React + Vite + Tailwind frontend, FastAPI + SQLAlchemy backend, SQLite database, JWT authentication, and an AI Habit Coach with a rule-based fallback.

## Status
HabiTrack includes account authentication, habit management, daily check-ins, monthly matrices, calendar views, analytics, and achievement progress.

## Run (development)
1. Copy `backend/.env.example` to `backend/.env` and replace `SECRET_KEY`.
2. Backend: `cd backend`, `python -m venv .venv`, activate it, `pip install -r requirements.txt`, then `python -m uvicorn app.main:app --reload --port 8000`.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Frontend: `cd frontend`, `npm install`, then `npm run dev`.
5. Open `http://localhost:5173`.

## Validation

- Backend: `cd backend && python -m pytest -q`
- Frontend: `cd frontend && npm run check`

## Production deployment

The repository includes a single-container Docker deployment that serves the Vite frontend and FastAPI backend together. `docker-compose.yml` adds PostgreSQL.

Set the required secrets and start the stack:

```powershell
$env:SECRET_KEY = python -c "import secrets; print(secrets.token_urlsafe(64))"
$env:POSTGRES_PASSWORD = python -c "import secrets; print(secrets.token_urlsafe(32))"
$env:FRONTEND_URL = "https://your-domain.example"
docker compose up --build -d
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for details.
