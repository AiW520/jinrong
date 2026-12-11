from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class MarketQuote(Base):
    __tablename__ = "market_quotes"
    __table_args__ = (
        UniqueConstraint("asset_id", "source", "observed_at", name="uq_quote_observation"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    asset_id: Mapped[int] = mapped_column(ForeignKey("assets.id"), index=True)
    symbol: Mapped[str] = mapped_column(String(64), index=True)
    price: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    change: Mapped[Decimal | None] = mapped_column(Numeric(24, 8))
    change_percent: Mapped[Decimal | None] = mapped_column(Numeric(16, 8))
    currency: Mapped[str] = mapped_column(String(16), default="USD")
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    collected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    source: Mapped[str] = mapped_column(String(128))
    frequency: Mapped[str] = mapped_column(String(32), default="unknown")
    delay_status: Mapped[str] = mapped_column(String(32), default="unknown")
