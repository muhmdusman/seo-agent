from fastapi import APIRouter

from api.routes.auth import router as auth_router
from api.routes.search_console import router as search_console_router
from api.routes.agents import router as agent_router
from api.routes.fastn import router as fastn_router
from api.routes.scheduler import router as scheduler_router
from api.routes.seo import router as seo_router
from api.routes.market_research import router as market_research_router
from api.routes.account import router as account_router

router = APIRouter(
    prefix="/api/v1",
)

router.include_router(auth_router)
router.include_router(search_console_router)
router.include_router(agent_router)
router.include_router(fastn_router)
router.include_router(scheduler_router)
router.include_router(seo_router)
router.include_router(market_research_router)
router.include_router(account_router)
