import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.router import api_router
from app.core.config import settings
from app.core.db import engine
from app.core.logging import configure_logging
from app.core.redis import redis_client


@asynccontextmanager
async def lifespan(_: FastAPI):
    configure_logging(settings.log_level)
    yield
    await engine.dispose()
    await redis_client.aclose()


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Evidence-traceable financial market intelligence API.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Content-Type"],
)
app.include_router(api_router)


async def unavailable(_: Request, exc: Exception) -> JSONResponse:
    logging.getLogger(__name__).warning("Database request failed (%s)", type(exc).__name__)
    return JSONResponse(
        status_code=503,
        content={
            "error": {
                "code": "DATA_STORE_UNAVAILABLE",
                "message": "数据服务暂不可用，请检查数据库连接和迁移状态。",
            }
        },
    )


for exception in (SQLAlchemyError, OSError, TimeoutError):
    app.add_exception_handler(exception, unavailable)


@app.get("/", tags=["system"])
async def root() -> dict[str, str]:
    return {"service": settings.app_name, "docs": "/docs"}
