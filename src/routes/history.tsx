import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, Trash2 } from "lucide-react";
import { clearHistory, fetchHistory, isApiConfigured } from "@/services/api";
import HistoryTable from "@/components/HistoryTable";
import type { HistoryEntry } from "@/types";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Prediction History — SignSetu ISL" },
      {
        name: "description",
        content:
          "Review every Indian Sign Language prediction from your sessions with confidence scores and timestamps.",
      },
      { property: "og:title", content: "Prediction History — SignSetu ISL" },
      {
        property: "og:description",
        content: "Every recognised sign from your sessions, with confidence and timestamps.",
      },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isApiConfigured()) {
      setError("No prediction API is configured. Set VITE_API_URL to load stored history.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistory();
      setEntries(Array.isArray(data) ? data : []);
    } catch {
      setError("Couldn't load prediction history. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleClear = async () => {
    try {
      await clearHistory();
      setEntries([]);
    } catch {
      setError("Couldn't clear the history right now.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold sm:text-3xl">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {entries.length} recorded prediction{entries.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleClear()}
            disabled={!entries.length}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
        </div>
      </header>

      <div className="mt-8">
        <HistoryTable entries={entries} loading={loading} error={error} />
      </div>
    </div>
  );
}
