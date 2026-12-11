from datetime import UTC, datetime
from decimal import Decimal
from unittest.mock import AsyncMock, Mock

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.core.db import get_db
from app.main import app
from app.schemas.market import MarketQuoteResponse


@pytest.fixture
def database():
    db = AsyncMock()

    async def override():
        yield db

    app.dependency_overrides[get_db] = override
    yield db
    app.dependency_overrides.clear()


def test_empty_database_does_not_invent_quotes(database):
    database.execute.return_value = Mock(scalars=list)
    with TestClient(app) as client:
        response = client.get("/api/v1/market/overview")
    assert response.status_code == 200
    assert response.json()["data_status"] == "unavailable"
    assert response.json()["quotes"] == []


def test_database_failure_is_503_and_redacts_credentials(database):
    database.execute.side_effect = OperationalError(
        "SELECT", {}, Exception("postgres://admin:secret@private-server")
    )
    with TestClient(app) as client:
        response = client.get("/api/v1/market/overview")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "DATA_STORE_UNAVAILABLE"
    assert "secret" not in response.text
    assert "private-server" not in response.text


def test_decimal_precision_and_observation_time_preserved():
    observation = datetime(2020, 1, 1, tzinfo=UTC)
    quote = MarketQuoteResponse(
        symbol="TEST",
        price=Decimal("100000000000.12345678"),
        change=None,
        change_percent=None,
        currency="USD",
        observed_at=observation,
        collected_at=observation,
        source="test-fixture",
        frequency="daily",
        delay_status="historical",
    )
    assert quote.model_dump(mode="json")["price"] == "100000000000.12345678"
    assert quote.observed_at == observation
