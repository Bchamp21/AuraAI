export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  stripe_customer_id: string | null;
  subscription_status: "free" | "active" | "canceled";
  subscription_tier: "free" | "pro";
  messages_used_this_month: number;
}

export interface StreamChunk {
  type: "text" | "done" | "error";
  text?: string;
  message?: string;
}
