"""Contracts for the market research feature: API payloads and LLM output."""

from datetime import datetime
from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Source = Literal["reddit", "web"]
Depth = Literal["quick", "standard", "deep"]
RunStatus = Literal["queued", "running", "completed", "failed"]

DEPTH_RESULTS = {"quick": 15, "standard": 30, "deep": 60}

MAX_LABELS = 6
_EMPTY = {"", "none", "null", "n/a", "na", "unknown", "nil", "-"}
_SENTIMENT_ALIASES = {"positive": "pos", "negative": "neg", "neu": "neutral", "mix": "mixed"}
# Small models often report the platform or poster as a "competitor".
_PLATFORMS = (
    "reddit", "google", "facebook", "instagram", "youtube", "tiktok", "twitter", "quora",
    "trustpilot", "g2", "capterra", "amazon", "yelp", "linkedin", "medium",
)


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------

class MarketResearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product: ShortText = Field(description="Product, brand or category to research.", examples=["project management app"])
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=600)] = ""
    audience: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)] = ""
    market: Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)] = ""
    competitors: list[ShortText] = Field(default_factory=list, max_length=8)
    sources: list[Source] = Field(default_factory=lambda: ["reddit", "web"], min_length=1)
    depth: Depth = "standard"
    site_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] = ""

    @field_validator("sources")
    @classmethod
    def _dedupe_sources(cls, value: list[str]) -> list[str]:
        return list(dict.fromkeys(value))

    @field_validator("competitors")
    @classmethod
    def _dedupe_competitors(cls, value: list[str]) -> list[str]:
        seen: dict[str, str] = {}
        for name in value:
            seen.setdefault(name.lower(), name)
        return list(seen.values())


class MarketResearchRunSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    product: str
    market: str
    site_url: str
    sources: list[str]
    status: RunStatus
    stage: str
    error: str | None
    created_at: datetime
    finished_at: datetime | None
    headline: str = ""
    relevant: int = 0


class MarketResearchRunOut(MarketResearchRunSummary):
    description: str
    audience: str
    competitors: list[str]
    depth: str
    model: str
    queries: list[dict[str, Any]]
    progress: dict[str, Any]
    summary: dict[str, Any]
    evidence: list[dict[str, Any]]
    started_at: datetime | None


class MarketResearchCreated(BaseModel):
    id: UUID
    status: RunStatus


# ---------------------------------------------------------------------------
# LLM output
# ---------------------------------------------------------------------------

def _as_labels(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, list):
        raise ValueError("must be a list of strings")
    labels: list[str] = []
    for item in value:
        if not isinstance(item, str):
            continue
        label = " ".join(item.split()).strip(" .,;:")[:80]
        if label.lower() not in _EMPTY and label.lower() not in (x.lower() for x in labels):
            labels.append(label)
    return labels[:MAX_LABELS]


def is_brand_name(name: str) -> bool:
    """False for platforms, subreddits, usernames and URLs."""
    low = name.lower().strip()
    if not low or low.startswith(("r/", "u/", "@", "http", "www.")) or "/" in low:
        return False
    return not any(low == p or low.startswith(p + " ") for p in _PLATFORMS)


class PlannedSearch(BaseModel):
    source: Source
    query: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=120)]

    @field_validator("source", mode="before")
    @classmethod
    def _source(cls, value: Any) -> Any:
        if isinstance(value, str):
            value = value.strip().lower().removesuffix("_search")
        return value


class Insight(BaseModel):
    """What the evaluator extracts from one search result."""

    relevant: bool
    sentiment: Literal["pos", "neg", "neutral", "mixed"] = "neutral"
    pain_points: list[str] = Field(default_factory=list)
    feature_requests: list[str] = Field(default_factory=list)
    competitors: list[str] = Field(default_factory=list)
    keywords: list[str] = Field(default_factory=list)
    question: str | None = None
    buying_intent: bool = False
    quote: str | None = None
    confidence: float = Field(default=0.5, ge=0, le=1)

    @field_validator("sentiment", mode="before")
    @classmethod
    def _sentiment(cls, value: Any) -> Any:
        if isinstance(value, str):
            value = value.strip().lower()
            return _SENTIMENT_ALIASES.get(value, value)
        return "neutral" if value is None else value

    @field_validator("pain_points", "feature_requests", "keywords", mode="before")
    @classmethod
    def _lower_labels(cls, value: Any) -> list[str]:
        return [label.lower() for label in _as_labels(value)]

    @field_validator("competitors", mode="before")
    @classmethod
    def _names(cls, value: Any) -> list[str]:
        return [name for name in _as_labels(value) if is_brand_name(name)]

    @field_validator("question", "quote", mode="before")
    @classmethod
    def _optional_text(cls, value: Any) -> str | None:
        if not isinstance(value, str) or value.strip().lower() in _EMPTY:
            return None
        return " ".join(value.split())[:300]

    @field_validator("confidence", mode="before")
    @classmethod
    def _confidence(cls, value: Any) -> Any:
        if isinstance(value, str):
            try:
                value = float(value.strip().rstrip("%"))
            except ValueError:
                return 0.5
        if isinstance(value, (int, float)) and 1 < value <= 100:
            return value / 100
        return 0.5 if value is None else value


class ContentIdea(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=200)]
    target_keyword: Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)] = ""
    angle: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] = ""
    format: Annotated[str, StringConstraints(strip_whitespace=True, max_length=60)] = "article"


class Strategy(BaseModel):
    executive_summary: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1500)] = ""
    positioning: Annotated[str, StringConstraints(strip_whitespace=True, max_length=800)] = ""
    actions: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=400)]] = Field(
        min_length=1, max_length=6,
    )
    content_ideas: list[ContentIdea] = Field(default_factory=list, max_length=6)
