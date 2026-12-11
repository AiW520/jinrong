from unittest.mock import AsyncMock

from fastapi.testclient import TestClient

from app.api.routes import health
from app.main import app


def test_liveness_works_without_external_services():
    with TestClient(app) as client:
        assert client.get("/api/v1/system/live").status_code == 200


def test_readiness_failure_is_not_success(monkeypatch):
    monkeypatch.setattr(health, "check_postgres", AsyncMock(side_effect=OSError("password=secret")))
    monkeypatch.setattr(health, "check_redis", AsyncMock())
    with TestClient(app) as client:
        response = client.get("/api/v1/system/health")
    assert response.status_code == 503
    assert response.json()["status"] == "degraded"
    assert response.json()["dependencies"]["redis"]["status"] == "ok"
    assert "secret" not in response.text


def test_readiness_requires_both_dependencies(monkeypatch):
    monkeypatch.setattr(health, "check_postgres", AsyncMock())
    monkeypatch.setattr(health, "check_redis", AsyncMock())
    with TestClient(app) as client:
        response = client.get("/api/v1/system/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
