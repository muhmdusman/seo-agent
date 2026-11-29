from pydantic import BaseModel, EmailStr


class GoogleUserInfo(BaseModel):
    google_id: str
    email: EmailStr
    email_verified: bool
    username: str
    full_name: str | None = None
    avatar_url: str | None = None
