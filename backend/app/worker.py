"""Run with celery -A app.worker.celery_app worker --loglevel=info."""

from datetime import UTC, datetime

from celery import Celery

from app.core.config import settings

celery_app = Celery("market_radar", broker=settings.redis_url, backend=settings.redis_url)
celery_app.conf.update(
    timezone="UTC",
    enable_utc=True,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    task_track_started=True,
    task_time_limit=60,
    task_soft_time_limit=50,
    result_expires=3600,
    broker_connection_retry_on_startup=True,
    beat_schedule={"system-heartbeat": {"task": "system.heartbeat", "schedule": 60.0}},
)


@celery_app.task(name="system.heartbeat")
def heartbeat() -> dict[str, str]:
    """Verifies background execution, not data synchronization."""
    return {"status": "ok", "executed_at": datetime.now(UTC).isoformat()}
