import { useState } from "react";
import Sidebar from "../components/Layout/Sidebar";
import Header from "../components/Layout/Header";
import ChatWindow from "../components/Chat/ChatWindow";
import { useChatStore } from "../store/chatStore";

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { activeConversationId, conversations } = useChatStore();

  const activeTitle = activeConversationId
    ? conversations.find((c) => c.id === activeConversationId)?.title
    : undefined;

  return (
    <div className="flex h-full">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          title={activeTitle}
        />
        <main className="flex-1 overflow-hidden">
          <ChatWindow />
        </main>
      </div>
    </div>
  );
}
