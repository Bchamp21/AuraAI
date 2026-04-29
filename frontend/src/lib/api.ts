import { getAuthToken } from "./supabase";
import type { Conversation, Message, UserProfile, StreamChunk } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function authHeaders(): Promise<HeadersInit> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

// ── User ─────────────────────────────────────────────────────────────────────

export async function fetchProfile(): Promise<UserProfile> {
  const res = await fetch(`${BASE_URL}/user/profile`, {
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ── Conversations ─────────────────────────────────────────────────────────────

export async function fetchConversations(): Promise<Conversation[]> {
  const res = await fetch(`${BASE_URL}/conversations`, {
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createConversation(title = "New Chat"): Promise<Conversation> {
  const res = await fetch(`${BASE_URL}/conversations`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function renameConversation(id: string, title: string): Promise<Conversation> {
  const res = await fetch(`${BASE_URL}/conversations/${id}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteConversation(id: string): Promise<void> {
  await fetch(`${BASE_URL}/conversations/${id}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  const res = await fetch(`${BASE_URL}/conversations/${conversationId}/messages`, {
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ── Chat Streaming ────────────────────────────────────────────────────────────

export async function streamChat(
  content: string,
  conversationId: string | null,
  onChunk: (chunk: StreamChunk) => void,
  onConversationId: (id: string) => void,
): Promise<void> {
  const token = await getAuthToken();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${BASE_URL}/chat/stream`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      content,
      conversation_id: conversationId,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Stream failed");
  }

  // Pick up conversation id from response header
  const convId = res.headers.get("X-Conversation-Id");
  if (convId) onConversationId(convId);

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const raw = line.slice(6).trim();
        if (!raw) continue;
        try {
          const chunk: StreamChunk = JSON.parse(raw);
          onChunk(chunk);
        } catch {
          // ignore parse errors
        }
      }
    }
  }
}

// ── Billing ───────────────────────────────────────────────────────────────────

export async function createCheckoutSession(successUrl: string, cancelUrl: string) {
  const res = await fetch(`${BASE_URL}/billing/create-checkout-session`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({ success_url: successUrl, cancel_url: cancelUrl }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ url: string }>;
}

export async function createPortalSession() {
  const res = await fetch(`${BASE_URL}/billing/create-portal-session`, {
    method: "POST",
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ url: string }>;
}
