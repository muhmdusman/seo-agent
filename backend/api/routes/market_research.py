import logging
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import settings
from db.dbconfig import get_db
from dependencies.auth import authenticate
from schemas.market_research import (
    DEPTH_RESULTS, MarketResearchCreated, MarketResearchRequest, MarketResearchRunOut, MarketResearchRunSummary,
)
from services.market_research_service import (
    MarketResearchService, QuotaExceededError, RunInProgressError, execute_run, render_markdown, run_detail,
    summary_card,
)
from tools.market_search_tool import source_status

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/market-research", tags=["Market research"])


@router.get("/options")
async def options(user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    """Form options, source capabilities and the caller's monthly quota."""
    used = await MarketResearchService(db).monthly_usage(UUID(user["sub"]))
    limit = settings.MARKET_RESEARCH_MONTHLY_LIMIT
    return {
        "sources": source_status(),
        "depths": [{"id": key, "max_results": min(value, settings.MARKET_RESEARCH_MAX_RESULTS)}
                   for key, value in DEPTH_RESULTS.items()],
        "limits": {"max_competitors": 8},
        "usage": {"used": used, "limit": limit, "remaining": max(limit - used, 0) if limit else None},
    }


@router.post("/runs", status_code=status.HTTP_202_ACCEPTED, response_model=MarketResearchCreated)
async def create_run(body: MarketResearchRequest, background: BackgroundTasks,
                     user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    """Queue a Reddit/web voice-of-customer study. Poll GET /runs/{id} for progress."""
    if not settings.MARKET_RESEARCH_API_KEY:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Market research is not configured: the LLM API key is missing.")
    try:
        run = await MarketResearchService(db).create_run(UUID(user["sub"]), body)
    except RunInProgressError as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, str(exc)) from exc
    except QuotaExceededError as exc:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, str(exc)) from exc

    if settings.MARKET_RESEARCH_EXECUTOR == "celery":
        from workers.market_research_worker import run_market_research

        run_market_research.delay(str(run.id))
    else:
        background.add_task(execute_run, run.id)
    return MarketResearchCreated(id=run.id, status=run.status)


@router.get("/runs", response_model=list[MarketResearchRunSummary])
async def list_runs(limit: int = Query(20, ge=1, le=100), site_url: str | None = Query(None, max_length=2000),
                    user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    runs = await MarketResearchService(db).list_runs(UUID(user["sub"]), limit, site_url)
    return [summary_card(run) for run in runs]


async def _owned_run(db: AsyncSession, user: dict, run_id: UUID):
    run = await MarketResearchService(db).get_run(UUID(user["sub"]), run_id)
    if run is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Market research run not found.")
    return run


@router.get("/runs/{run_id}", response_model=MarketResearchRunOut)
async def get_run(run_id: UUID, response: Response, user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    return run_detail(await _owned_run(db, user, run_id))


@router.get("/runs/{run_id}/report.md")
async def download_report(run_id: UUID, user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    run = await _owned_run(db, user, run_id)
    if run.status != "completed":
        raise HTTPException(status.HTTP_409_CONFLICT, f"The run is {run.status}.")
    return Response(render_markdown(run), media_type="text/markdown; charset=utf-8", headers={
        "Content-Disposition": f'attachment; filename="market-research-{run_id}.md"',
    })


@router.delete("/runs/{run_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_run(run_id: UUID, user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    if not await MarketResearchService(db).delete_run(UUID(user["sub"]), run_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Run not found or still in progress.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
