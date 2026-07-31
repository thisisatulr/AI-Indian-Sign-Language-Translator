declare module "@/services/api" {
  import type { AxiosInstance } from "axios";
  import type { Prediction, HistoryEntry } from "@/types";

  export const client: AxiosInstance;
  export function isApiConfigured(): boolean;
  export function predictSign(image: string, options?: object): Promise<Prediction>;
  export function fetchHistory(params?: Record<string, unknown>): Promise<HistoryEntry[]>;
  export function clearHistory(): Promise<unknown>;
  export function saveSentence(sentence: string): Promise<unknown>;
  const api: AxiosInstance;
  export default api;
}
