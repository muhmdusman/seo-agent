from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import settings
from models.oauth_account import OAuthAccount
from models.seo_report import SEOReport
from models.user import User
from schemas.account import ONBOARDING_FIELDS, OnboardingUpdate
from services.market_research_service import MarketResearchService, month_start


class AccountService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user(self, user_id: UUID) -> User | None:
        return await self.db.get(User, user_id)

    async def profile(self, user: User) -> dict[str, Any]:
        period = month_start()
        reviews = await self.db.scalar(
            select(func.count(SEOReport.id)).where(SEOReport.user_id == user.id, SEOReport.created_at >= period,
                                                   SEOReport.status == "completed")
        )
        research = await MarketResearchService(self.db).monthly_usage(user.id)
        google = await self.db.scalar(select(func.count(OAuthAccount.id)).where(OAuthAccount.user_id == user.id))
        limit = settings.MARKET_RESEARCH_MONTHLY_LIMIT or None
        return {
            "id": user.id, "email": user.email, "username": user.username, "full_name": user.full_name,
            "avatar_url": user.avatar_url, "created_at": user.created_at, "onboarding": user.onboarding or {},
            "onboarding_completed": user.onboarding_completed_at is not None,
            "google_connected": bool(google),
            "usage": {"seo_reviews": {"used": int(reviews or 0), "limit": None},
                      "market_research": {"used": research, "limit": limit}},
            "period_start": period,
        }

    async def update_onboarding(self, user: User, body: OnboardingUpdate) -> User:
        changes = body.model_dump(exclude_unset=True, exclude={"completed"})
        state = dict(user.onboarding or {})
        state.update({key: value for key, value in changes.items() if key in ONBOARDING_FIELDS})
        # Reassign so SQLAlchemy sees the JSONB change.
        user.onboarding = state
        if body.completed is True and user.onboarding_completed_at is None:
            user.onboarding_completed_at = datetime.now(timezone.utc)
        elif body.completed is False:
            user.onboarding_completed_at = None
        await self.db.commit()
        await self.db.refresh(user)
        return user
