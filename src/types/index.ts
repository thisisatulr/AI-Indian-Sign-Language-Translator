export interface Prediction {
  label: string;
  confidence: number;
  alternatives?: { label: string; confidence: number }[];
}

export interface HistoryEntry {
  id: string;
  label: string;
  confidence: number;
  createdAt: string;
  sentence?: string;
}
