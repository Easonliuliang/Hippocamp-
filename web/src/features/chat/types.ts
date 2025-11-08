import type { FilterState } from "../memory-browser/types";
import type { RecallResult } from "../../hooks/useMemory";
import type { ObserverIngest } from "../../hooks/useObserver";

export type ChatRole = "user" | "assistant" | "system";

export type RecallResultWithTrace = RecallResult & {
  ingests: ObserverIngest[];
};

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  accent?: "cyan" | "magenta" | "lime" | "amber" | "neutral";
  results?: RecallResultWithTrace[];
  filters?: FilterState;
  metadataSummary?: string;
}

export type ChatMode = "recall" | "write";

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  preview: string;
  recallCount: number;
  mode: ChatMode;
}
