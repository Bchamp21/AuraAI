import os
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError

security = HTTPBearer()

FREE_MESSAGE_LIMIT = 50


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security),
) -> dict:
    token = credentials.credentials
    try:
        jwt_secret = os.getenv("SUPABASE_JWT_SECRET", "")
        # Supabase JWTs are HS256 signed with the JWT secret
        payload = jwt.decode(
            token,
            jwt_secret,
            algorithms=["HS256"],
            options={"verify_aud": False},
        )
        user_id: str = payload.get("sub")
        email: str = payload.get("email", "")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing sub",
            )
        return {"id": user_id, "email": email}
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}",
        )


def check_message_limit(user_id: str, profile: dict) -> None:
    tier = profile.get("subscription_tier", "free")
    if tier == "pro":
        return
    used = profile.get("messages_used_this_month", 0)
    if used >= FREE_MESSAGE_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Free tier limit reached ({FREE_MESSAGE_LIMIT} messages/month). Please upgrade to Pro.",
        )
