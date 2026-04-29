import json
import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from anthropic import AsyncAnthropic
from utils.auth import get_current_user, check_message_limit
from utils.supabase_client import get_supabase
from models.schemas import MessageCreate
from datetime import datetime, timezone

router = APIRouter()
anthropic_client = AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are a helpful, friendly, and knowledgeable AI assistant.
You provide clear, accurate, and concise responses. When writing code, use proper
formatting and explain your reasoning."""


async def _stream_response(messages: list, conversation_id: str, user_id: str):
    sb = get_supabase()
    full_response = ""

    try:
        async with anthropic_client.messages.stream(
            model="claude-sonnet-4-6",
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            messages=messages,
        ) as stream:
            async for text in stream.text_stream:
                full_response += text
                yield f"data: {json.dumps({'type': 'text', 'text': text})}\n\n"

        # Save assistant message to DB
        sb.table("messages").insert(
            {
                "conversation_id": conversation_id,
                "role": "assistant",
                "content": full_response,
            }
        ).execute()

        # Update conversation updated_at
        sb.table("conversations").update(
            {"updated_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", conversation_id).execute()

        # Increment message count for user
        sb.rpc("increment_message_count", {"user_id_input": user_id}).execute()

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"


@router.post("/stream")
async def stream_chat(
    body: MessageCreate,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    user_id = current_user["id"]

    # Get user profile and check limits
    profile_result = (
        sb.table("profiles").select("*").eq("id", user_id).single().execute()
    )
    if not profile_result.data:
        # Auto-create profile
        profile_data = {
            "id": user_id,
            "email": current_user["email"],
            "subscription_status": "free",
            "subscription_tier": "free",
            "messages_used_this_month": 0,
        }
        sb.table("profiles").insert(profile_data).execute()
        profile = profile_data
    else:
        profile = profile_result.data

    check_message_limit(user_id, profile)

    # Get or create conversation
    if body.conversation_id:
        conv_result = (
            sb.table("conversations")
            .select("id")
            .eq("id", body.conversation_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )
        if not conv_result.data:
            raise HTTPException(status_code=404, detail="Conversation not found")
        conversation_id = body.conversation_id
    else:
        # Auto-title from first message (first 40 chars)
        title = body.content[:40] + ("..." if len(body.content) > 40 else "")
        new_conv = (
            sb.table("conversations")
            .insert({"user_id": user_id, "title": title})
            .execute()
        )
        conversation_id = new_conv.data[0]["id"]

    # Save user message
    sb.table("messages").insert(
        {"conversation_id": conversation_id, "role": "user", "content": body.content}
    ).execute()

    # Fetch conversation history for context
    history = (
        sb.table("messages")
        .select("role, content")
        .eq("conversation_id", conversation_id)
        .order("created_at")
        .execute()
    )
    messages = [{"role": m["role"], "content": m["content"]} for m in (history.data or [])]

    headers = {"X-Conversation-Id": conversation_id}
    return StreamingResponse(
        _stream_response(messages, conversation_id, user_id),
        media_type="text/event-stream",
        headers=headers,
    )
