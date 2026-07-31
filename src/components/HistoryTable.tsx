import type { HistoryEntry } from "@/types";
import ConfidenceBar from "./ConfidenceBar";
import LoadingSpinner from "./LoadingSpinner";

interface HistoryTableProps {
  entries: HistoryEntry[];
  loading?: boolean;
  error?: string | null;
}

function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function HistoryTable({ entries, loading, error }: HistoryTableProps) {
  if (loading) {
    return (
      <div className="surface-panel p-8">
        <LoadingSpinner label="Loading prediction history…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="surface-panel p-8 text-sm text-destructive">{error}</div>
    );
  }

  if (!entries.length) {
    return (
      <div className="surface-panel p-10 text-center">
        <p className="font-display text-lg font-semibold">No predictions yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Translated signs from your sessions will be listed here.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-panel overflow-hidden">
      {/* Mobile: stacked cards */}
      <ul className="divide-y divide-border md:hidden">
        {entries.map((entry) => (
          <li key={entry.id} className="p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <span className="truncate font-display text-lg font-bold">{entry.label}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatTime(entry.createdAt)}
              </span>
            </div>
            <div className="mt-3">
              <ConfidenceBar value={entry.confidence} />
            </div>
            {entry.sentence ? (
              <p className="mt-3 text-sm text-muted-foreground">{entry.sentence}</p>
            ) : null}
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <table className="hidden w-full text-left text-sm md:table">
        <thead className="bg-secondary/60 text-xs uppercase tracking-widest text-muted-foreground">
          <tr>
            <th scope="col" className="px-6 py-3 font-semibold">
              Sign
            </th>
            <th scope="col" className="px-6 py-3 font-semibold">
              Confidence
            </th>
            <th scope="col" className="px-6 py-3 font-semibold">
              Sentence
            </th>
            <th scope="col" className="px-6 py-3 text-right font-semibold">
              Time
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {entries.map((entry) => (
            <tr key={entry.id} className="transition-colors hover:bg-secondary/40">
              <td className="px-6 py-4 font-display text-base font-bold">{entry.label}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <ConfidenceBar value={entry.confidence} compact className="w-36" />
                  <span className="tabular-nums text-xs text-muted-foreground">
                    {(entry.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </td>
              <td className="max-w-xs truncate px-6 py-4 text-muted-foreground">
                {entry.sentence ?? "—"}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-right text-xs text-muted-foreground">
                {formatTime(entry.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HistoryTable;
