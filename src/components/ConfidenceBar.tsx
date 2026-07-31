import { cn } from "@/lib/utils";

interface ConfidenceBarProps {
  value: number;
  label?: string;
  compact?: boolean;
  className?: string;
}

function tone(value: number) {
  if (value >= 0.8) return "bg-success";
  if (value >= 0.5) return "bg-accent";
  return "bg-destructive";
}

export function ConfidenceBar({ value, label, compact, className }: ConfidenceBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;

  return (
    <div className={cn("w-full", className)}>
      {!compact && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span className="truncate">{label ?? "Confidence"}</span>
          <span className="tabular-nums">{pct.toFixed(1)}%</span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Confidence"}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-700 ease-out", tone(value))}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default ConfidenceBar;
