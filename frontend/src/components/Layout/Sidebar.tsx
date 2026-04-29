import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  MessageSquare,
  Trash2,
  Pencil,
  Check,
  X,
  ChevronRight,
  Sparkles,
  CreditCard,
  LogOut,
} from "lucide-react";
import clsx from "clsx";
import { supabase } from "../../lib/supabase";
import {
  fetchConversations,
  deleteConversation,
  renameConversation,
} from "../../lib/api";
import { useChatStore } from "../../store/chatStore";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: Props) {
  const navigate = useNavigate();
  const {
    conversations,
    setConversations,
    removeConversation,
    updateConversationTitle,
    activeConversationId,
    setActiveConversationId,
    profile,
  } = useChatStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    fetchConversations().then(setConversations).catch(console.error);
  }, []);

  const handleNew = () => {
    setActiveConversationId(null);
    navigate("/chat");
    onClose();
  };

  const handleSelect = (id: string) => {
    setActiveConversationId(id);
    navigate("/chat");
    onClose();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteConversation(id);
    removeConversation(id);
  };

  const handleRenameStart = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(title);
  };

  const handleRenameCommit = async (id: string) => {
    if (editTitle.trim()) {
      await renameConversation(id, editTitle.trim());
      updateConversationTitle(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const usagePercent =
    profile ? Math.min((profile.messages_used_this_month / 50) * 100, 100) : 0;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          "fixed top-0 left-0 h-full w-64 bg-gray-900 border-r border-gray-800 z-30",
          "flex flex-col transition-transform duration-200",
          "lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-500" />
            <span className="font-bold text-lg">AuraAI</span>
          </div>
          <button onClick={onClose} className="lg:hidden btn-ghost p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat */}
        <div className="px-3 py-3">
          <button onClick={handleNew} className="btn-primary w-full">
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>

        {/* Conversations */}
        <nav className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
          {conversations.length === 0 && (
            <p className="text-gray-600 text-xs text-center py-8">No conversations yet</p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => handleSelect(conv.id)}
              className={clsx(
                "group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer text-sm",
                "hover:bg-gray-800 transition-colors",
                activeConversationId === conv.id
                  ? "bg-gray-800 text-white"
                  : "text-gray-400"
              )}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />

              {editingId === conv.id ? (
                <input
                  autoFocus
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRenameCommit(conv.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 bg-gray-700 rounded px-1 text-white text-sm outline-none"
                />
              ) : (
                <span className="flex-1 truncate">{conv.title}</span>
              )}

              <div className="hidden group-hover:flex items-center gap-0.5">
                {editingId === conv.id ? (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRenameCommit(conv.id); }}
                      className="p-1 hover:text-green-400"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingId(null); }}
                      className="p-1 hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={(e) => handleRenameStart(e, conv.id, conv.title)}
                      className="p-1 hover:text-gray-200"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, conv.id)}
                      className="p-1 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-gray-800 p-3 space-y-2">
          {/* Usage bar (free tier) */}
          {profile?.subscription_tier === "free" && (
            <div className="px-1">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Messages this month</span>
                <span>{profile.messages_used_this_month}/50</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={clsx(
                    "h-full rounded-full transition-all",
                    usagePercent >= 90 ? "bg-red-500" : "bg-brand-500"
                  )}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
          )}

          {profile?.subscription_tier === "free" && (
            <button
              onClick={() => navigate("/pricing")}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
                         bg-gradient-to-r from-brand-600 to-purple-600
                         text-white text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-4 h-4" />
              Upgrade to Pro
              <ChevronRight className="w-4 h-4 ml-auto" />
            </button>
          )}

          <button
            onClick={() => navigate("/account")}
            className="btn-ghost w-full justify-start text-gray-400"
          >
            <CreditCard className="w-4 h-4" />
            Account
          </button>

          <button
            onClick={() => supabase.auth.signOut()}
            className="btn-ghost w-full justify-start text-gray-500"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
