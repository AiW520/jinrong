from redis.asyncio import Redis

from app.core.config import settings

redis_client = Redis.from_url(
    settings.redis_url,
    decode_responses=True,
    socket_connect_timeout=settings.dependency_timeout_seconds,
    socket_timeout=settings.dependency_timeout_seconds,
)
