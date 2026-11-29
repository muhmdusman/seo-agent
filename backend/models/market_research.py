from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base


class MarketResearchRun(Base):
    """One Reddit/web voice-of-customer study for a product."""

    __tablename__ = "market_research_runs"
    __table_args__ = (
        CheckConstraint("status IN ('queued', 'running', 'completed', 'failed')", name="ck_market_research_status"),
        Index("ix_market_research_user_created", "user_id", "created_at"),
    )

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    site_url: Mapped[str] = mapped_column(String(2000), default="", server_default="")

    product: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(Text, default="", server_default="")
    audience: Mapped[str] = mapped_column(String(200), default="", server_default="")
    market: Mapped[str] = mapped_column(String(120), default="", server_default="")
    competitors: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    sources: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    depth: Mapped[str] = mapped_column(String(20), default="standard", server_default="standard")
    max_results: Mapped[int] = mapped_column(Integer, default=30, server_default="30")

    status: Mapped[str] = mapped_column(String(20), default="queued", server_default="queued", index=True)
    stage: Mapped[str] = mapped_column(String(30), default="queued", server_default="queued")
    progress: Mapped[dict] = mapped_column(JSONB, default=dict, server_default="{}")
    model: Mapped[str] = mapped_column(String(200), default="", server_default="")
    queries: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    evidence: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    summary: Mapped[dict] = mapped_column(JSONB, default=dict, server_default="{}")
    error: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
