"""Add Reddit/web market research runs."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "8b2e3f4a5c61"
down_revision = "7a1d2e3f4b50"
branch_labels = None
depends_on = None


def upgrade():
    jsonb = postgresql.JSONB(astext_type=sa.Text())
    op.create_table(
        "market_research_runs",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=False),
        sa.Column("site_url", sa.String(length=2000), server_default="", nullable=False),
        sa.Column("product", sa.String(length=120), nullable=False),
        sa.Column("description", sa.Text(), server_default="", nullable=False),
        sa.Column("audience", sa.String(length=200), server_default="", nullable=False),
        sa.Column("market", sa.String(length=120), server_default="", nullable=False),
        sa.Column("competitors", jsonb, server_default="[]", nullable=False),
        sa.Column("sources", jsonb, server_default="[]", nullable=False),
        sa.Column("depth", sa.String(length=20), server_default="standard", nullable=False),
        sa.Column("max_results", sa.Integer(), server_default="30", nullable=False),
        sa.Column("status", sa.String(length=20), server_default="queued", nullable=False),
        sa.Column("stage", sa.String(length=30), server_default="queued", nullable=False),
        sa.Column("progress", jsonb, server_default="{}", nullable=False),
        sa.Column("model", sa.String(length=200), server_default="", nullable=False),
        sa.Column("queries", jsonb, server_default="[]", nullable=False),
        sa.Column("evidence", jsonb, server_default="[]", nullable=False),
        sa.Column("summary", jsonb, server_default="{}", nullable=False),
        sa.Column("error", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("finished_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("status IN ('queued', 'running', 'completed', 'failed')", name="ck_market_research_status"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_market_research_runs_user_id", "market_research_runs", ["user_id"])
    op.create_index("ix_market_research_runs_status", "market_research_runs", ["status"])
    op.create_index("ix_market_research_user_created", "market_research_runs", ["user_id", "created_at"])


def downgrade():
    op.drop_index("ix_market_research_user_created", table_name="market_research_runs")
    op.drop_index("ix_market_research_runs_status", table_name="market_research_runs")
    op.drop_index("ix_market_research_runs_user_id", table_name="market_research_runs")
    op.drop_table("market_research_runs")
