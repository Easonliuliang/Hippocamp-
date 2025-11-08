import { useState } from "react"

import ChatArea from "@/components/chat-area"
import SettingsPanel from "@/components/settings-panel"
import IconExtension from "@/components/icons/icon-extension"
import IconHistory from "@/components/icons/icon-history"
import IconNewChat from "@/components/icons/icon-new-chat"
import { cn } from "@/lib/utils"

interface ChatSummary {
  id: string
  title: string
  preview: string
  updatedAt: string
}

const chats: ChatSummary[] = [
  {
    id: "workspace-ops",
    title: "Workspace AI Ops",
    preview: "Drafted the incident post-mortem and queued follow-up tasks.",
    updatedAt: "2m ago",
  },
  {
    id: "sdk-onboarding",
    title: "SDK Onboarding Flow",
    preview: "Summarized docs, highlighted breaking API changes for the release plan.",
    updatedAt: "12m ago",
  },
  {
    id: "memory-sync",
    title: "Memory Sync Strategy",
    preview: "Compared Redis vs. SQLite for offline sync guarantees.",
    updatedAt: "27m ago",
  },
  {
    id: "design-review",
    title: "Design Review Prep",
    preview: "Outlined talking points for tomorrow's stakeholder review.",
    updatedAt: "1h ago",
  },
]

export default function V0Page() {
  const [selectedModel, setSelectedModel] = useState("gpt-4")
  const [selectedChat, setSelectedChat] = useState<string | null>(chats[0]?.id ?? null)

  const activeChat = chats.find((chat) => chat.id === selectedChat)

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-[#04070b] via-[#05080c] to-[#04070b] text-foreground">
      <header className="glass-dark border-b border-white/10 px-6 h-16 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Hippocamp Memory Engine</p>
          <h1 className="text-lg font-semibold text-foreground">AI Workspace Console</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="glass px-3 py-2 text-xs font-medium rounded-lg flex items-center gap-2 hover:bg-white/15 transition-colors">
            <IconHistory className="w-4 h-4 text-accent" />
            Recent
          </button>
          <button className="glass px-3 py-2 text-xs font-medium rounded-lg flex items-center gap-2 hover:bg-white/15 transition-colors">
            <IconExtension className="w-4 h-4 text-accent" />
            Extensions
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <aside className="lg:w-72 glass-dark border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Conversations</h2>
              <p className="text-xs text-muted-foreground">Synced across your memory vault.</p>
            </div>
            <button className="glass px-2.5 py-2 rounded-lg hover:bg-white/15 transition-colors">
              <IconNewChat className="w-5 h-5 text-accent" />
            </button>
          </div>

          <div className="p-4 flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-12rem)]">
            {chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat.id)}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 text-sm",
                  "hover:bg-white/10 hover:border-white/10 glass",
                  selectedChat === chat.id
                    ? "border-accent/40 bg-white/[0.08] shadow-[0_18px_42px_rgba(0,217,255,0.12)]"
                    : "border-white/5"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{chat.title}</span>
                  <span className="text-[11px] text-muted-foreground">{chat.updatedAt}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{chat.preview}</p>
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 flex overflow-hidden">
          <ChatArea selectedModel={selectedModel} selectedChat={activeChat?.title ?? null} />
          <div className="hidden xl:block">
            <SettingsPanel selectedModel={selectedModel} onModelChange={setSelectedModel} />
          </div>
        </main>
      </div>
    </div>
  )
}
