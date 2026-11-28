from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from db.dbconfig import get_db
from dependencies.auth import authenticate
from schemas.account import AccountOut, OnboardingUpdate
from services.account_service import AccountService

router = APIRouter(prefix="/account", tags=["Account"])


async def _user(db: AsyncSession, user: dict):
    account = await AccountService(db).get_user(UUID(user["sub"]))
    if account is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Account not found.")
    return account


@router.get("/me", response_model=AccountOut)
async def me(response: Response, user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    service = AccountService(db)
    return await service.profile(await _user(db, user))


@router.patch("/onboarding", response_model=AccountOut)
async def update_onboarding(body: OnboardingUpdate, user=Depends(authenticate), db: AsyncSession = Depends(get_db)):
    service = AccountService(db)
    account = await service.update_onboarding(await _user(db, user), body)
    return await service.profile(account)
