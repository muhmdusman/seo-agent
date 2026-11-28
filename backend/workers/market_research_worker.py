"""Celery entry point for market research runs (MARKET_RESEARCH_EXECUTOR=celery)."""

import asyncio
import sys
from uuid import UUID

from core.celery_app import celery_app

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())


@celery_app.task(name="workers.market_research_worker.run_market_research", acks_late=True)
def run_market_research(run_id: str) -> None:
    # execute_run records failures on the row itself, so Celery retries are not
    # needed and would only re-spend the user's LLM budget.
    from services.market_research_service import execute_run

    asyncio.run(execute_run(UUID(run_id)))
