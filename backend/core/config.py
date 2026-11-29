from functools import lru_cache
from urllib.parse import urlsplit, urlunsplit

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    
    APP_NAME:str = Field(...)
    DEBUG: bool = False

    DATABASE_URL: str = Field(...)

    GOOGLE_CLIENT_ID: str = Field(...)
    GOOGLE_CLIENT_SECRET: str = Field(...)
    GOOGLE_REDIRECT_URI:str = Field()

    JWT_SECRET: str = Field(...)
    JWT_ALGORITHM: str = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    APP_URL:str = Field(...)
    FRONTEND_URL: str = Field(...)
    REFRESH_TOKEN_EXPIRY_DAYS:int = Field(...)

    # Shrinks agent prompts to fit a low tokens-per-minute allowance, at the
    # cost of analysis depth. Set to false once the provider account has a
    # higher rate limit.
    SEO_DEMO_MODE: bool = Field(default=True)
    # Optional override for the local prompt-size guard; provider token quotas vary.
    SEO_PROMPT_CHAR_BUDGET: int = Field(default=0, ge=0, le=100000)

    # ------------------------------------------------------------------
    # LLM provider
    # ------------------------------------------------------------------
    # Both agents talk to the model through LiteLLM, so the provider is
    # selected by the model id prefix. Keeping the id here means the weekly
    # agent, the daily agent, and check_rate_limit.py cannot drift apart.
    #
    # Env var names are matched case-insensitively, so GROQ_API_KEY,
    # Groq_Api_Key, and groq_api_key in .env all populate this field.
    GROQ_API_KEY: str = Field(...)
    LLM_MODEL_ID: str = Field(default="groq/openai/gpt-oss-120b")

    # Optional: only needed if LLM_MODEL_ID is pointed back at a mistral/ id.
    MISTRAL_API_KEY: str = Field(default="")

    # PageSpeed Insights / Core Web Vitals. Optional at import time so tests
    # and non-performance environments can still boot.
    PAGESPEED_API_KEY: str = Field(default="")
    
    # Email Service Configuration (SMTP)
    SMTP_HOST: str = Field(default="smtp.gmail.com")
    SMTP_PORT: int = Field(default=587)
    SMTP_USERNAME: str = Field(...)
    SMTP_PASSWORD: str = Field(...)
    SMTP_FROM_EMAIL: str = Field(...)
    SMTP_FROM_NAME: str = Field(default="Search Console Agent")
    
    # Scheduler Configuration
    SCHEDULER_ENABLED: bool = True
    DAILY_REPORT_TIME: str = "08:00"
    # When set, POST /scheduler/trigger requires a matching X-Scheduler-Token header.
    SCHEDULER_TRIGGER_TOKEN: str = Field(default="")
    ADMIN_EMAIL: str = Field(...)

    # Fastn workflow execution. The API key is optional at startup so local
    # development and tests can boot without the integration configured.
    FASTN_API_BASE_URL: str = Field(default="https://api.fastn.dev")
    FASTN_WORKFLOW_ID: str = Field(default="wf_3dd1351b36da")
    FASTN_DESTINATIONS_WORKFLOW_ID: str = Field(default="wf_84cad8eacfc8")
    FASTN_WIDGET_ID: str = Field(default="wgt_e50e98094782")
    FASTN_API_KEY: str = Field(default="")
    FASTN_AUTH_HEADER: str = Field(default="Authorization")
    FASTN_AUTH_SCHEME: str = Field(default="Bearer")
    FASTN_TENANT_HEADER: str = Field(default="x-end-org-id")
    FASTN_INSTALLATION_HEADER: str = Field(default="x-installation-id")
    FASTN_TIMEOUT_SECONDS: float = Field(default=30.0, gt=0)

    # ------------------------------------------------------------------
    # Market research (Reddit + web voice-of-customer)
    # ------------------------------------------------------------------
    # Optional Reddit "script"/"web" app credentials. With them the agent uses
    # Reddit's official OAuth API (search + top comments). Without them it
    # falls back to public site:reddit.com metasearch, which needs no key.
    REDDIT_CLIENT_ID: str = Field(default="")
    REDDIT_CLIENT_SECRET: str = Field(default="")
    REDDIT_USER_AGENT: str = Field(default="seoup-agent/1.0 (market research)")
    # Leave empty to reuse LLM_MODEL_ID.
    MARKET_RESEARCH_MODEL_ID: str = Field(default="")
    # Runs per user per calendar month. 0 disables the quota.
    MARKET_RESEARCH_MONTHLY_LIMIT: int = Field(default=30, ge=0)
    MARKET_RESEARCH_MAX_RESULTS: int = Field(default=40, ge=5, le=120)
    # "inline" runs in the API process (FastAPI background task).
    # "celery" hands the run to the Celery worker; use it on hosts that freeze
    # the process after the response is sent.
    MARKET_RESEARCH_EXECUTOR: str = Field(default="inline", pattern="^(inline|celery)$")

    #redis config
    # REDIS_HOST:str = Field(...)|"localhost"
    # REDIS_PORT:int = Field(...)|6379
    REDIS_URL: str = Field("redis://redis:6379/0")

    @property
    def ASYNC_DATABASE_URL(self) -> str:
        """Return a SQLAlchemy async Postgres URL.

        Managed platforms commonly expose DATABASE_URL as postgresql:// or
        postgres://. The app uses SQLAlchemy async sessions with psycopg, so
        normalize those URLs at the edge while keeping local
        postgresql+psycopg:// values unchanged.
        """
        parsed = urlsplit(self.DATABASE_URL)

        if parsed.scheme in {"postgres", "postgresql"}:
            return urlunsplit(parsed._replace(scheme="postgresql+psycopg"))

        return self.DATABASE_URL

    @property
    def LLM_API_KEY(self) -> str:
        """Return the credential matching the provider prefix in LLM_MODEL_ID."""
        provider = self.LLM_MODEL_ID.split("/", 1)[0].strip().lower()

        if provider == "mistral":
            return self.MISTRAL_API_KEY

        return self.GROQ_API_KEY

    @property
    def MARKET_RESEARCH_MODEL(self) -> str:
        return self.MARKET_RESEARCH_MODEL_ID.strip() or self.LLM_MODEL_ID

    @property
    def MARKET_RESEARCH_API_KEY(self) -> str:
        provider = self.MARKET_RESEARCH_MODEL.split("/", 1)[0].strip().lower()
        return self.MISTRAL_API_KEY if provider == "mistral" else self.GROQ_API_KEY

    @property
    def REDDIT_API_ENABLED(self) -> bool:
        return bool(self.REDDIT_CLIENT_ID.strip() and self.REDDIT_CLIENT_SECRET.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
