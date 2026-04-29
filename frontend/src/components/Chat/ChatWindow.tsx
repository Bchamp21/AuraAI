import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { streamChat, fetchMessages } from "../../lib/api";
import { useChatStore } from "../../store/chatStore";

const STARTERS = [
  "Explain quantum computing in simple terms",
  "Write a Python function to sort a list of dicts",
  "Help me draft a professional email",
  "What are the best practices for React state management?",
];

export default function ChatWindow() {
  const {
    activeConversationId,
    setActiveConversationId,
    messages,
    setMessages,
    appendMessage,
    appendToLastAssistantMessage,
    addConversation,
    isStreaming,
    setIsStreaming,
  } = useChatStore();

  const bottomRef = useRef<HTMLDivElement>(null);
  const currentMessages = activeConversationId
    ? (messages[activeConversationId] ?? [])
    : [];

  // Load messages when switching conversations
  useEffect(() => {
    if (!activeConversationId) return;
    if (messages[activeConversationId]) return; // already loaded
    fetchMessages(activeConversationId)
      .then((msgs) => setMessages(activeConversationId, msgs))
      .catch(console.error);
  }, [activeConversationId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages]);

  const handleSend = async (content: string) => {
    if (isStreaming) return;
    setIsStreaming(true);

    // Optimistically add user message
    const tempConvId = activeConversationId ?? `temp-${Date.now()}`;
    const userMsg = {
      id: `user-${Date.now()}`,
      conversation_id: tempConvId,
      role: "user" as const,
      content,
      created_at: new Date().toISOString(),
    };

    if (activeConversationId) {
      appendMessage(activeConversationId, userMsg);
    }

    let resolvedConvId = activeConversationId;

    try {
      await streamChat(
        content,
        activeConversationId,
        (chunk) => {
          if (chunk.type === "text" && chunk.text && resolvedConvId) {
            appendToLastAssistantMessage(resolvedConvId, chunk.text);
          }
          if (chunk.type === "error") {
            console.error("Stream error:", chunk.message);
          }
        },
        (newConvId) => {
          resolvedConvId = newConvId;
          setActiveConversationId(newConvId);
          // Set user message under the real conversation ID
          setMessages(newConvId, [{ ...userMsg, conversation_id: newConvId }]);
          // Add to sidebar
          addConversation({
            id: newConvId,
            user_id: "",
            title: content.slice(0, 40) + (content.length > 40 ? "..." : ""),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      if (resolvedConvId) {
        appendMessage(resolvedConvId, {
          id: `err-${Date.now()}`,
          conversation_id: resolvedConvId,
          role: "assistant",
          content: `Error: ${message}`,
          created_at: new Date().toISOString(),
        });
      }
    } finally {
      setIsStreaming(false);
    }
  };

  const isEmpty = currentMessages.length === 0 && !activeConversationId;

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          // Welcome screen
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <Sparkles className="w-12 h-12 text-brand-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
            <p className="text-gray-400 mb-8 max-w-md">
              Ask me anything — coding, writing, research, analysis, and more.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="text-left px-4 py-3 rounded-xl bg-gray-800 hover:bg-gray-700
                             border border-gray-700 text-sm text-gray-300 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto py-4">
            {currentMessages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isStreaming={
                  isStreaming &&
                  i === currentMessages.length - 1 &&
                  msg.role === "assistant"
                }
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}
