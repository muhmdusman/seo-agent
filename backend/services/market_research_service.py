"""Persistence, quotas and execution for market research runs."""

from __future__ import annotations

import asyncio
import logging
import time
from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from agents.market_research_agent import MarketResearchAgent, MarketResearchError, headline
from core.config import settings
from db.dbconfig import AsyncSessionLocal
from models.market_research import MarketResearchRun
from schemas.market_research import DEPTH_RESULTS, MarketResearchRequest

logger = logging.getLogger(__name__)

ACTIVE_STATUSES = ("queued", "running")
# A run that has not finished in this window was lost with its process.
STALE_AFTER = timedelta(minutes=15)


class QuotaExceededError(Exception):
    pass


class RunInProgressError(Exception):
    pass


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def month_start(now: datetime | None = None) -> datetime:
    now = now or utcnow()
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


class MarketResearchService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # -- queries -------------------------------------------------------------

    async def expire_stale(self, user_id: UUID) -> None:
        cutoff = utcnow() - STALE_AFTER
        result = await self.db.execute(
            update(MarketResearchRun)
            .where(MarketResearchRun.user_id == user_id,
                   MarketResearchRun.status.in_(ACTIVE_STATUSES),
                   MarketResearchRun.created_at < cutoff)
            .values(status="failed", stage="failed", finished_at=utcnow(),
                    error="The run was interrupted before it finished. Please start it again.")
        )
        if result.rowcount:
            await self.db.commit()

    async def monthly_usage(self, user_id: UUID) -> int:
        return int(await self.db.scalar(
            select(func.count(MarketResearchRun.id)).where(
                MarketResearchRun.user_id == user_id,
                MarketResearchRun.created_at >= month_start(),
                MarketResearchRun.status != "failed",
            )
        ) or 0)

    async def list_runs(self, user_id: UUID, limit: int = 20, site_url: str | None = None) -> list[MarketResearchRun]:
        await self.expire_stale(user_id)
        stmt = select(MarketResearchRun).where(MarketResearchRun.user_id == user_id)
        if site_url:
            stmt = stmt.where(MarketResearchRun.site_url == site_url)
        rows = await self.db.scalars(stmt.order_by(MarketResearchRun.created_at.desc()).limit(limit))
        return list(rows)

    async def get_run(self, user_id: UUID, run_id: UUID) -> MarketResearchRun | None:
        await self.expire_stale(user_id)
        return await self.db.scalar(
            select(MarketResearchRun).where(MarketResearchRun.id == run_id, MarketResearchRun.user_id == user_id)
        )

    async def delete_run(self, user_id: UUID, run_id: UUID) -> bool:
        result = await self.db.execute(
            delete(MarketResearchRun).where(MarketResearchRun.id == run_id, MarketResearchRun.user_id == user_id,
                                            MarketResearchRun.status.notin_(ACTIVE_STATUSES))
        )
        await self.db.commit()
        return bool(result.rowcount)

    # -- create --------------------------------------------------------------

    async def create_run(self, user_id: UUID, body: MarketResearchRequest) -> MarketResearchRun:
        await self.expire_stale(user_id)
        active = await self.db.scalar(
            select(func.count(MarketResearchRun.id)).where(
                MarketResearchRun.user_id == user_id, MarketResearchRun.status.in_(ACTIVE_STATUSES))
        )
        if active:
            raise RunInProgressError("A market research run is already in progress. Wait for it to finish first.")
        limit = settings.MARKET_RESEARCH_MONTHLY_LIMIT
        if limit and await self.monthly_usage(user_id) >= limit:
            raise QuotaExceededError(f"You have used all {limit} market research runs for this month.")

        run = MarketResearchRun(
            user_id=user_id,
            site_url=body.site_url,
            product=body.product,
            description=body.description,
            audience=body.audience,
            market=body.market,
            competitors=body.competitors,
            sources=body.sources,
            depth=body.depth,
            max_results=min(DEPTH_RESULTS[body.depth], settings.MARKET_RESEARCH_MAX_RESULTS),
            model=settings.MARKET_RESEARCH_MODEL,
            status="queued",
            stage="queued",
        )
        self.db.add(run)
        await self.db.commit()
        await self.db.refresh(run)
        return run


def brief_for(run: MarketResearchRun) -> dict[str, Any]:
    return {
        "product": run.product, "description": run.description, "audience": run.audience, "market": run.market,
        "competitors": list(run.competitors or []), "sources": list(run.sources or ["reddit", "web"]),
        "max_results": run.max_results,
    }


async def execute_run(run_id: UUID, agent: MarketResearchAgent | None = None) -> None:
    """Background entry point. Owns its DB session and never raises."""
    started = time.perf_counter()
    async with AsyncSessionLocal() as db:
        run = await db.get(MarketResearchRun, run_id)
        if run is None or run.status != "queued":
            logger.warning("market research run %s missing or not queued", run_id)
            return
        run.status, run.stage, run.started_at = "running", "planning", utcnow()
        await db.commit()

        # Evaluation batches report progress concurrently; one AsyncSession
        # must never run two commits at once.
        session_lock = asyncio.Lock()

        async def on_stage(stage: str, progress: dict[str, Any]):
            async with session_lock:
                if "queries" in progress:
                    run.queries = progress.pop("queries")
                run.stage = stage
                run.progress = {**(run.progress or {}), **progress}
                await db.commit()

        try:
            result = await (agent or MarketResearchAgent()).run(brief_for(run), on_stage)
            run.queries = result["queries"]
            run.evidence = result["evidence"]
            run.summary = result["summary"]
            run.status, run.stage, run.finished_at = "completed", "completed", utcnow()
            run.progress = {**(run.progress or {}), "elapsed_seconds": round(time.perf_counter() - started, 1)}
            await db.commit()
            logger.info("market research %s completed: %d relevant in %.1fs", run_id,
                        result["summary"]["totals"]["relevant"], time.perf_counter() - started)
        except Exception as exc:
            if isinstance(exc, MarketResearchError):
                message = str(exc)
                logger.warning("market research %s: %s", run_id, exc)
            else:
                message = "The research run failed unexpectedly. Please try again in a few minutes."
                logger.exception("market research %s failed", run_id)
            await db.rollback()
            await db.execute(
                update(MarketResearchRun).where(MarketResearchRun.id == run_id)
                .values(status="failed", stage="failed", error=message[:500], finished_at=utcnow())
            )
            await db.commit()


def summary_card(run: MarketResearchRun) -> dict[str, Any]:
    summary = run.summary or {}
    return {
        "id": run.id, "product": run.product, "market": run.market, "site_url": run.site_url,
        "sources": run.sources or [], "status": run.status, "stage": run.stage, "error": run.error,
        "created_at": run.created_at, "finished_at": run.finished_at,
        "headline": headline(summary), "relevant": (summary.get("totals") or {}).get("relevant", 0),
    }


def run_detail(run: MarketResearchRun) -> dict[str, Any]:
    return {
        **summary_card(run),
        "description": run.description, "audience": run.audience, "competitors": run.competitors or [],
        "depth": run.depth, "model": run.model, "queries": run.queries or [], "progress": run.progress or {},
        "summary": run.summary or {}, "started_at": run.started_at,
        # Evidence is only useful once the run is done.
        "evidence": [
            {k: e.get(k) for k in ("url", "title", "snippet", "source", "subreddit", "query", "score",
                                   "num_comments", "status", "insight")}
            for e in (run.evidence or [])
        ] if run.status == "completed" else [],
    }


def _md_escape(text: str) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def render_markdown(run: MarketResearchRun) -> str:
    s = run.summary or {}
    totals = s.get("totals", {})
    lines = [f"# Market research: {run.product}", ""]
    meta = [f"Generated {run.finished_at:%Y-%m-%d %H:%M} UTC" if run.finished_at else ""]
    if run.market:
        meta.append(f"Market: {run.market}")
    if run.audience:
        meta.append(f"Audience: {run.audience}")
    lines += [" · ".join(m for m in meta if m), "",
              f"{totals.get('relevant', 0)} relevant discussions out of {totals.get('evaluated', 0)} analysed "
              f"({totals.get('reddit', 0)} Reddit, {totals.get('web', 0)} web).", ""]
    if s.get("executive_summary"):
        lines += ["## Summary", "", s["executive_summary"], ""]
    if s.get("positioning"):
        lines += ["## Positioning", "", s["positioning"], ""]
    lines += ["## Actions", ""] + [f"1. {a}" for a in s.get("actions", [])] + [""]
    if s.get("content_ideas"):
        lines += ["## Content ideas", "", "| Title | Keyword | Format | Angle |", "|---|---|---|---|"]
        lines += [f"| {_md_escape(i['title'])} | {_md_escape(i.get('target_keyword', ''))} | {_md_escape(i.get('format', ''))} | "
                  f"{_md_escape(i.get('angle', ''))} |" for i in s["content_ideas"]]
        lines.append("")
    for title, key in (("Pain points", "pain_points"), ("Feature requests", "feature_requests")):
        lines += [f"## {title}", ""] + ([f"- **{x['term']}**: {x['count']} mentions ([example]({x['example_url']}))"
                                         for x in s.get(key, [])] or ["- No strong signal."]) + [""]
    if s.get("keywords"):
        lines += ["## Keyword opportunities", "", "| Keyword | Mentions | Intent |", "|---|---|---|"]
        lines += [f"| {_md_escape(k['term'])} | {k['count']} | {k.get('intent', '')} |" for k in s["keywords"]]
        lines.append("")
    if s.get("competitors"):
        lines += ["## Competitors", "", "| Name | Mentions | Negativity | Top complaints |", "|---|---|---|---|"]
        lines += [f"| {_md_escape(c['name'])} | {c['mentions']} | {round(c['negativity'] * 100)}% | "
                  f"{_md_escape(', '.join(c['top_complaints']))} |" for c in s["competitors"]]
        lines.append("")
    if s.get("threads_to_answer"):
        lines += ["## Reddit threads worth answering", "",
                  "Answer helpfully, disclose your affiliation and follow each subreddit's rules. Nothing is posted automatically.", ""]
        lines += [f"- [{_md_escape(t['title'])}]({t['url']}) {t.get('subreddit', '')}: {t['question']}" for t in s["threads_to_answer"]]
        lines.append("")
    if s.get("quotes"):
        lines += ["## What people say", ""] + [f"> {q['text']} ([source]({q['url']}))\n" for q in s["quotes"]]
    if s.get("faq_jsonld"):
        lines += ["## FAQ schema draft", "", "```json", s["faq_jsonld"], "```", ""]
    return "\n".join(lines).rstrip() + "\n"
