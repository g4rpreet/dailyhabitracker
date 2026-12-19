from fastapi.testclient import TestClient

from app.main import app
from app.core.database import get_db


def test_habit_crud_and_log(test_db):
    def override_db():
        yield test_db

    app.dependency_overrides[get_db] = override_db
    client = TestClient(app)
    registered = client.post(
        "/api/auth/register",
        json={"name": "Habit Tester", "email": "habit@example.com", "password": "a-secure-password"},
    )
    token = registered.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/habits",
        headers=headers,
        json={"name": "Read", "category": "Learning", "target": 20, "unit": "minutes"},
    )
    assert created.status_code == 201
    habit_id = created.json()["id"]

    logged = client.put(
        f"/api/habits/{habit_id}/log",
        headers=headers,
        json={"date": "2026-12-12", "completed": True, "progress": 20},
    )
    assert logged.status_code == 200
    assert logged.json()["completed"] is True

    logs = client.get(f"/api/habits/{habit_id}/logs", headers=headers)
    assert logs.status_code == 200
    assert logs.json()[0]["date"] == "2026-12-12"

    deleted = client.delete(f"/api/habits/{habit_id}", headers=headers)
    assert deleted.status_code == 204
    app.dependency_overrides.clear()