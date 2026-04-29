import { useState, useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import clsx from "clsx";

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder }: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-4 border-t border-gray-800 bg-gray-950">
      <div className="max-w-3xl mx-auto">
        <div
          className={clsx(
            "flex items-end gap-3 bg-gray-800 rounded-2xl px-4 py-3",
            "border border-gray-700 focus-within:border-brand-500 transition-colors"
          )}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder ?? "Message AuraAI... (Shift+Enter for new line)"}
            rows={1}
            className={clsx(
              "flex-1 bg-transparent text-gray-100 placeholder-gray-500 text-sm",
              "resize-none outline-none leading-relaxed",
              "disabled:opacity-50"
            )}
          />
          <button
            onClick={handleSubmit}
            disabled={disabled || !value.trim()}
            className={clsx(
              "flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg",
              "transition-all duration-150",
              disabled || !value.trim()
                ? "text-gray-600 cursor-not-allowed"
                : "bg-brand-600 text-white hover:bg-brand-700 active:scale-95"
            )}
          >
            {disabled ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="text-center text-gray-600 text-xs mt-2">
          AuraAI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
