import asyncio
import logging

from fastapi import APIRouter, Response
from sqlalchemy import text

from app.core.config import settings
from app.core.db import SessionLocal
from app.core.redis import redis_client
from app.schemas.health import DependencyHealth, HealthResponse

logger = logging.getLogger(__name__)
router = APIRouter()


async def check_postgres() -> None:
    async with SessionLocal() as session:
        await session.execute(text("SELECT version_num FROM alembic_version"))


async def check_redis() -> None:
    await redis_client.ping()


async def probe(name: str, check) -> DependencyHealth:
    try:
        async with asyncio.timeout(settings.dependency_timeout_seconds):
            await check()
        return DependencyHealth(status="ok")
    except Exception as exc:  # noqa: BLE001 - health boundary must report dependency failures
        logger.warning("Dependency unavailable: %s (%s)", name, type(exc).__name__)
        return DependencyHealth(status="unavailable", detail="连接失败或尚未初始化")


@router.get("/live")
async def liveness() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@router.get("/health", response_model=HealthResponse, responses={503: {"model": HealthResponse}})
async def health(response: Response) -> HealthResponse:
    postgres, redis = await asyncio.gather(
        probe("postgres", check_postgres), probe("redis", check_redis)
    )
    dependencies = {"postgres": postgres, "redis": redis}
    healthy = all(item.status == "ok" for item in dependencies.values())
    response.status_code = 200 if healthy else 503
    return HealthResponse(
        status="ok" if healthy else "degraded",
        service=settings.app_name,
        version="0.1.0",
        dependencies=dependencies,
    )
