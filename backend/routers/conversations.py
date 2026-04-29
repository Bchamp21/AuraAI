from fastapi import APIRouter, Depends, HTTPException
from utils.auth import get_current_user
from utils.supabase_client import get_supabase
from models.schemas import ConversationCreate, ConversationUpdate

router = APIRouter()


@router.get("")
async def list_conversations(current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("conversations")
        .select("*")
        .eq("user_id", current_user["id"])
        .order("updated_at", desc=True)
        .limit(50)
        .execute()
    )
    return result.data or []


@router.post("")
async def create_conversation(
    body: ConversationCreate,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    result = (
        sb.table("conversations")
        .insert({"user_id": current_user["id"], "title": body.title or "New Chat"})
        .execute()
    )
    return result.data[0]


@router.patch("/{conversation_id}")
async def update_conversation(
    conversation_id: str,
    body: ConversationUpdate,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    result = (
        sb.table("conversations")
        .update({"title": body.title})
        .eq("id", conversation_id)
        .eq("user_id", current_user["id"])
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return result.data[0]


@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    sb.table("conversations").delete().eq("id", conversation_id).eq(
        "user_id", current_user["id"]
    ).execute()
    return {"deleted": True}


@router.get("/{conversation_id}/messages")
async def get_messages(
    conversation_id: str,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    # Verify ownership
    conv = (
        sb.table("conversations")
        .select("id")
        .eq("id", conversation_id)
        .eq("user_id", current_user["id"])
        .single()
        .execute()
    )
    if not conv.data:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msgs = (
        sb.table("messages")
        .select("*")
        .eq("conversation_id", conversation_id)
        .order("created_at")
        .execute()
    )
    return msgs.data or []
