import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatMode, Conversation } from "../types";
import { createId } from "../../../utils/id";

const STORAGE_KEY = "hippocamp.chat.conversations.v1";

function loadStoredConversations(): Conversation[] | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: Conversation[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const stored = loadStoredConversations();
    if (stored && stored.length > 0) {
      return stored;
    }
    const initial = createSeedConversation();
    return [initial];
  });
  const [activeId, setActiveId] = useState<string>(() => conversations[0]?.id ?? createId("conv"));

  useEffect(() => {
    if (!conversations.some((conversation) => conversation.id === activeId)) {
      setActiveId(conversations[0]?.id ?? createSeedConversation().id);
    }
  }, [conversations, activeId]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch (error) {
      console.error("Failed to persist conversations", error);
    }
  }, [conversations]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? conversations[0],
    [conversations, activeId]
  );

  const createConversation = useCallback(
    (title?: string, mode: ChatMode = "recall") => {
      const conversation: Conversation = {
        id: createId("conv"),
        title: title ?? `新会话 ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        preview: "还没有内容，开始一段对话吧。",
        recallCount: 0,
        mode
      };
      setConversations((prev) => [conversation, ...prev]);
      setActiveId(conversation.id);
      return conversation;
    },
    []
  );

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const updateConversation = useCallback((id: string, patch: Partial<Conversation>) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === id
          ? {
              ...conversation,
              ...patch,
              updatedAt: patch.updatedAt ?? Date.now()
            }
          : conversation
      )
    );
  }, []);

  return {
    conversations,
    activeConversation,
    activeId,
    createConversation,
    selectConversation,
    updateConversation
  };
}

function createSeedConversation(): Conversation {
  return {
    id: createId("conv"),
    title: "暗夜记忆演示",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    preview: "问我最近的工作记录，或把新的灵感写进记忆库。",
    recallCount: 0,
    mode: "recall"
  };
}
