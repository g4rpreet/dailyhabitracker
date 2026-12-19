from fastapi.testclient import TestClient

from app.main import app
from app.core.database import get_db


def test_habits_are_isolated_by_user(test_db):
    def override_db():
        yield test_db

    app.dependency_overrides[get_db] = override_db
    client = TestClient(app)

    first = client.post(
        "/api/auth/register",
        json={"name": "First User", "email": "first@example.com", "password": "a-secure-password"},
    )
    second = client.post(
        "/api/auth/register",
        json={"name": "Second User", "email": "second@example.com", "password": "a-secure-password"},
    )
    first_token = first.json()["access_token"]
    second_token = second.json()["access_token"]

    created = client.post(
        "/api/habits",
        headers={"Authorization": f"Bearer {first_token}"},
        json={"name": "Private Habit"},
    )
    habit_id = created.json()["id"]

    denied = client.get(
        f"/api/habits/{habit_id}/logs",
        headers={"Authorization": f"Bearer {second_token}"},
    )
    assert denied.status_code == 404

    unauthorized = client.get("/api/habits")
    assert unauthorized.status_code == 401
    app.dependency_overrides.clear()