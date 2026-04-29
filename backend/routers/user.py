from fastapi import APIRouter, Depends
from utils.auth import get_current_user
from utils.supabase_client import get_supabase

router = APIRouter()


@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("profiles")
        .select("*")
        .eq("id", current_user["id"])
        .single()
        .execute()
    )
    if not result.data:
        # Auto-create profile if missing
        new_profile = {
            "id": current_user["id"],
            "email": current_user["email"],
            "subscription_status": "free",
            "subscription_tier": "free",
            "messages_used_this_month": 0,
        }
        sb.table("profiles").insert(new_profile).execute()
        return new_profile
    return result.data
