"""Opt-in real PostgreSQL test using a uniquely named schema, never app tables."""

import os
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from uuid import uuid4

import httpx
import pytest
from alembic.config import Config
from sqlalchemy import text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from alembic import command
from app.core.db import get_db
from app.main import app
from app.models import Asset, MarketQuote


@pytest.mark.asyncio
async def test_postgres_migration_latest_quote_and_downgrade():
    url = os.environ.get("TEST_DATABASE_URL")
    if not url:
        pytest.skip("TEST_DATABASE_URL not set; real PostgreSQL test was not run")
    schema = "test_radar_" + uuid4().hex
    admin = create_async_engine(url)
    test_engine = None
    try:
        async with admin.begin() as connection:
            await connection.execute(text(f'CREATE SCHEMA "{schema}"'))
        test_engine = create_async_engine(
            url, connect_args={"server_settings": {"search_path": schema}}
        )

        def migration(connection, direction):
            config = Config("alembic.ini")
            config.attributes["connection"] = connection
            if direction == "up":
                command.upgrade(config, "head")
            else:
                command.downgrade(config, "base")

        async with test_engine.begin() as connection:
            await connection.run_sync(migration, "up")
        session_factory = async_sessionmaker(test_engine, expire_on_commit=False)
        now = datetime.now(UTC)
        async with session_factory.begin() as db:
            asset = Asset(
                symbol="TEST_FIXTURE", name="Integration fixture", asset_type="test", currency="USD"
            )
            db.add(asset)
            await db.flush()
            for offset, price in ((1, "10.12345678"), (0, "12.12345678")):
                db.add(
                    MarketQuote(
                        asset_id=asset.id,
                        symbol=asset.symbol,
                        price=Decimal(price),
                        change=None,
                        change_percent=None,
                        currency="USD",
                        observed_at=now - timedelta(days=offset),
                        collected_at=now,
                        source="test-fixture",
                        frequency="daily",
                        delay_status="historical",
                    )
                )

        async def override():
            async with session_factory() as db:
                yield db

        app.dependency_overrides[get_db] = override
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client:
            response = await client.get("/api/v1/market/overview")
        assert response.status_code == 200
        assert len(response.json()["quotes"]) == 1
        assert response.json()["quotes"][0]["price"] == "12.12345678"
        assert response.json()["quotes"][0]["delay_status"] == "historical"
        async with test_engine.begin() as connection:
            await connection.run_sync(migration, "down")
            count = await connection.scalar(
                text(
                    "SELECT count(*) FROM information_schema.tables "
                    "WHERE table_schema=:schema AND table_name IN ('assets','market_quotes')"
                ),
                {"schema": schema},
            )
            assert count == 0
    finally:
        app.dependency_overrides.clear()
        if test_engine:
            await test_engine.dispose()
        async with admin.begin() as connection:
            await connection.execute(text(f'DROP SCHEMA IF EXISTS "{schema}" CASCADE'))
        await admin.dispose()
