from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import distinct_on
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.models.market_quote import MarketQuote
from app.schemas.market import MarketOverviewResponse, MarketQuoteResponse

router = APIRouter()


@router.get("/overview", response_model=MarketOverviewResponse)
async def market_overview(db: Annotated[AsyncSession, Depends(get_db)]) -> MarketOverviewResponse:
    # PostgreSQL DISTINCT ON selects one latest observation per asset.
    statement = (
        select(MarketQuote)
        .ext(distinct_on(MarketQuote.asset_id))
        .order_by(MarketQuote.asset_id, MarketQuote.observed_at.desc(), MarketQuote.id.desc())
        .limit(100)
    )
    result = await db.execute(statement)
    quotes = list(result.scalars())
    return MarketOverviewResponse(
        data_status="available" if quotes else "unavailable",
        generated_at=datetime.now(UTC),
        quotes=[MarketQuoteResponse.model_validate(quote) for quote in quotes],
        message=None if quotes else "尚未同步行情数据。",
    )
