from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Text120 = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]
Goal = Literal["more_traffic", "more_leads", "fix_technical", "content_strategy", "market_research", "other"]
Role = Literal["founder", "marketer", "developer", "agency", "other"]
WebsiteType = Literal["ecommerce", "service-based", "content/publisher", "saas", "other"]
WebsiteSize = Literal["1-10", "11-30", "31-100", "101-300", "301+"]

ONBOARDING_FIELDS = ("business_name", "website_url", "product", "audience", "primary_goal", "role", "competitors",
                     "website_type", "website_size",
                     "site_url", "step")


class OnboardingUpdate(BaseModel):
    """Partial update; omitted fields keep their saved value."""

    model_config = ConfigDict(extra="forbid")

    business_name: Text120 | None = None
    website_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] | None = None
    product: Text120 | None = None
    audience: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)] | None = None
    primary_goal: Goal | None = None
    role: Role | None = None
    website_type: WebsiteType | None = None
    website_size: WebsiteSize | None = None
    competitors: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]] | None = \
        Field(default=None, max_length=8)
    # The Search Console property chosen during onboarding.
    site_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] | None = None
    step: int | None = Field(default=None, ge=0, le=10)
    completed: bool | None = None


class UsageItem(BaseModel):
    used: int
    limit: int | None


class AccountOut(BaseModel):
    id: UUID
    email: str
    username: str | None
    full_name: str | None
    avatar_url: str | None
    created_at: datetime
    onboarding: dict
    onboarding_completed: bool
    google_connected: bool
    usage: dict[str, UsageItem]
    period_start: datetime
