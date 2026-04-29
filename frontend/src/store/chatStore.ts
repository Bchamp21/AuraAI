import { create } from "zustand";
import type { Conversation, Message, UserProfile } from "../types";

interface ChatState {
  // Auth
  profile: UserProfile | null;
  setProfile: (p: UserProfile | null) => void;

  // Conversations
  conversations: Conversation[];
  setConversations: (c: Conversation[]) => void;
  addConversation: (c: Conversation) => void;
  removeConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;

  // Active conversation
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;

  // Messages
  messages: Record<string, Message[]>; // keyed by conversation_id
  setMessages: (conversationId: string, msgs: Message[]) => void;
  appendMessage: (conversationId: string, msg: Message) => void;
  appendToLastAssistantMessage: (conversationId: string, text: string) => void;

  // Streaming state
  isStreaming: boolean;
  setIsStreaming: (v: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),

  conversations: [],
  setConversations: (conversations) => set({ conversations }),
  addConversation: (c) =>
    set((s) => ({ conversations: [c, ...s.conversations] })),
  removeConversation: (id) =>
    set((s) => ({
      conversations: s.conversations.filter((c) => c.id !== id),
      activeConversationId:
        s.activeConversationId === id ? null : s.activeConversationId,
    })),
  updateConversationTitle: (id, title) =>
    set((s) => ({
      conversations: s.conversations.map((c) =>
        c.id === id ? { ...c, title } : c
      ),
    })),

  activeConversationId: null,
  setActiveConversationId: (id) => set({ activeConversationId: id }),

  messages: {},
  setMessages: (conversationId, msgs) =>
    set((s) => ({ messages: { ...s.messages, [conversationId]: msgs } })),
  appendMessage: (conversationId, msg) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [conversationId]: [...(s.messages[conversationId] ?? []), msg],
      },
    })),
  appendToLastAssistantMessage: (conversationId, text) =>
    set((s) => {
      const msgs = [...(s.messages[conversationId] ?? [])];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant") {
        msgs[msgs.length - 1] = { ...last, content: last.content + text };
      } else {
        msgs.push({
          id: `streaming-${Date.now()}`,
          conversation_id: conversationId,
          role: "assistant",
          content: text,
          created_at: new Date().toISOString(),
        });
      }
      return { messages: { ...s.messages, [conversationId]: msgs } };
    }),

  isStreaming: false,
  setIsStreaming: (isStreaming) => set({ isStreaming }),
}));
