from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict


class MarketQuoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    symbol: str
    price: Decimal
    change: Decimal | None
    change_percent: Decimal | None
    currency: str
    observed_at: datetime
    collected_at: datetime
    source: str
    frequency: str
    delay_status: str


class MarketOverviewResponse(BaseModel):
    data_status: Literal["available", "unavailable"]
    generated_at: datetime
    quotes: list[MarketQuoteResponse]
    message: str | None = None
