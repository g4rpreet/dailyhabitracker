from fastapi.testclient import TestClient

from app.main import app
from app.core.database import get_db


def test_register_login_and_profile(test_db):
    def override_db():
        yield test_db

    app.dependency_overrides[get_db] = override_db
    client = TestClient(app)

    registered = client.post(
        "/api/auth/register",
        json={"name": "Deploy Tester", "email": "deploy@example.com", "password": "a-secure-password"},
    )
    assert registered.status_code == 201
    token = registered.json()["access_token"]

    profile = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert profile.status_code == 200
    assert profile.json()["email"] == "deploy@example.com"

    duplicate = client.post(
        "/api/auth/register",
        json={"name": "Deploy Tester", "email": "deploy@example.com", "password": "a-secure-password"},
    )
    assert duplicate.status_code == 409
    app.dependency_overrides.clear()