# Deployment

## Docker Compose

Generate secrets and set them before starting:

```powershell
$env:SECRET_KEY = python -c "import secrets; print(secrets.token_urlsafe(64))"
$env:POSTGRES_PASSWORD = python -c "import secrets; print(secrets.token_urlsafe(32))"
$env:FRONTEND_URL = "http://localhost:8000"
docker compose up --build -d
```

Open `http://localhost:8000`. PostgreSQL data is persisted in the `postgres_data` volume.

For a public deployment, set `FRONTEND_URL` to the exact public HTTPS origin and serve the app through HTTPS with the hosting platform or a reverse proxy.

## Required environment variables

- `SECRET_KEY`: long random value used to sign JWTs.
- `DATABASE_URL`: PostgreSQL or SQLite connection URL.
- `FRONTEND_URL`: comma-separated allowed frontend origins.
- `ENVIRONMENT`: set to `production`.

## Health check

`GET /api/health`
