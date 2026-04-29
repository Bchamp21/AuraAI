from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    conversation_id: Optional[str] = None
    content: str


class ConversationCreate(BaseModel):
    title: Optional[str] = "New Chat"


class ConversationUpdate(BaseModel):
    title: str


class Message(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: datetime


class Conversation(BaseModel):
    id: str
    user_id: str
    title: str
    created_at: datetime
    updated_at: datetime


class UserProfile(BaseModel):
    id: str
    email: str
    subscription_status: str
    subscription_tier: str
    messages_used_this_month: int


class CheckoutSessionCreate(BaseModel):
    price_id: str
    success_url: str
    cancel_url: str
