import { RecallResult } from "../../hooks/useMemory";
import { ObserverIngest } from "../../hooks/useObserver";

export interface FilterState {
  source: string;
  kind: string;
  minScore: number;
  text: string;
  timeRange?: string;
}

export interface ResultWithTrace extends RecallResult {
  ingests: ObserverIngest[];
}
