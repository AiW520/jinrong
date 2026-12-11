"""Assets and source-traceable quotes.

Revision ID: 0001
"""

import sqlalchemy as sa

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def timestamps():
    return [
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    ]


def upgrade():
    op.create_table(
        "assets",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("symbol", sa.String(64), nullable=False),
        sa.Column("name", sa.String(128), nullable=False),
        sa.Column("asset_type", sa.String(32), nullable=False),
        sa.Column("currency", sa.String(16), nullable=False),
        *timestamps(),
    )
    op.create_index("ix_assets_symbol", "assets", ["symbol"], unique=True)
    op.create_index("ix_assets_asset_type", "assets", ["asset_type"])
    op.create_table(
        "market_quotes",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("asset_id", sa.Integer(), sa.ForeignKey("assets.id"), nullable=False),
        sa.Column("symbol", sa.String(64), nullable=False),
        sa.Column("price", sa.Numeric(24, 8), nullable=False),
        sa.Column("change", sa.Numeric(24, 8)),
        sa.Column("change_percent", sa.Numeric(16, 8)),
        sa.Column("currency", sa.String(16), nullable=False),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("collected_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("source", sa.String(128), nullable=False),
        sa.Column("frequency", sa.String(32), nullable=False),
        sa.Column("delay_status", sa.String(32), nullable=False),
        *timestamps(),
        sa.UniqueConstraint("asset_id", "source", "observed_at", name="uq_quote_observation"),
    )
    for column in ("asset_id", "symbol", "observed_at"):
        op.create_index(f"ix_market_quotes_{column}", "market_quotes", [column])


def downgrade():
    op.drop_table("market_quotes")
    op.drop_table("assets")
