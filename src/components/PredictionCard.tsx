import { Sparkles } from "lucide-react";
import type { Prediction } from "@/types";
import ConfidenceBar from "./ConfidenceBar";
import LoadingSpinner from "./LoadingSpinner";

interface PredictionCardProps {
  prediction: Prediction | null;
  loading?: boolean;
  error?: string | null;
}

export function PredictionCard({ prediction, loading, error }: PredictionCardProps) {
  return (
    <article className="surface-panel p-6">
      <header className="flex items-center justify-between gap-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Current sign
        </h2>
        <Sparkles className="h-4 w-4 shrink-0 text-accent" />
      </header>

      {error ? (
        <p className="mt-6 text-sm text-destructive">{error}</p>
      ) : prediction ? (
        <div key={prediction.label} className="mt-4 animate-rise">
          <p className="font-display text-5xl font-extrabold leading-none text-gradient">
            {prediction.label}
          </p>
          <div className="mt-6">
            <ConfidenceBar value={prediction.confidence} />
          </div>

          {prediction.alternatives?.length ? (
            <div className="mt-6 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Other candidates
              </p>
              {prediction.alternatives.slice(0, 3).map((alt) => (
                <div key={alt.label} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 truncate text-sm">{alt.label}</span>
                  <ConfidenceBar value={alt.confidence} compact />
                  <span className="w-12 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                    {(alt.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : loading ? (
        <div className="mt-8">
          <LoadingSpinner label="Reading your sign…" />
        </div>
      ) : (
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          Start the camera and hold a sign steady inside the frame. Predictions appear here in real
          time.
        </p>
      )}
    </article>
  );
}

export default PredictionCard;
