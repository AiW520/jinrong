from collections.abc import Sequence
from datetime import datetime
from typing import Protocol


class MarketQuoteRecord(Protocol):
    symbol: str
    price: float
    observed_at: datetime
    source: str


class MarketDataProvider(Protocol):
    name: str

    async def fetch_quotes(self, symbols: Sequence[str]) -> list[MarketQuoteRecord]:
        """Fetch normalized quotes from one provider adapter."""
