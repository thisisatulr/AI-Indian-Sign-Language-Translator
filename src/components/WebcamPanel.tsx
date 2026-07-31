import { forwardRef, useCallback, useState } from "react";
import Webcam from "react-webcam";
import { Camera, CameraOff, SwitchCamera } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WebcamPanelProps {
  active: boolean;
  onToggle: () => void;
  streaming?: boolean;
  className?: string;
}

const videoConstraints = { width: 1280, height: 720 };

/**
 * Camera surface. The parent owns the ref so it can call
 * `ref.current.getScreenshot()` on its own capture interval.
 */
export const WebcamPanel = forwardRef<Webcam, WebcamPanelProps>(function WebcamPanel(
  { active, onToggle, streaming, className },
  ref,
) {
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback(() => {
    setError("Camera access was blocked. Allow permission in your browser and try again.");
  }, []);

  return (
    <div className={cn("surface-panel overflow-hidden", className)}>
      <div className="relative aspect-video w-full bg-secondary">
        {active ? (
          <Webcam
            ref={ref}
            audio={false}
            mirrored={facingMode === "user"}
            screenshotFormat="image/jpeg"
            screenshotQuality={0.9}
            videoConstraints={{ ...videoConstraints, facingMode }}
            onUserMediaError={handleError}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="glow-bg flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
            <CameraOff className="h-8 w-8 text-muted-foreground" />
            <p className="max-w-xs text-sm text-muted-foreground">
              {error ?? "Camera is off. Start the camera to begin translating signs in real time."}
            </p>
          </div>
        )}

        {active && (
          <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-primary/40" />
        )}

        {active && streaming && (
          <span className="absolute left-4 top-4 inline-flex animate-pulse-ring items-center gap-2 rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-destructive-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive-foreground" />
            LIVE
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-transform duration-200 hover:scale-[1.02]",
            active
              ? "border border-border text-foreground"
              : "bg-brand text-primary-foreground shadow-lg",
          )}
        >
          <Camera className="h-4 w-4" />
          {active ? "Stop camera" : "Start camera"}
        </button>

        <button
          type="button"
          disabled={!active}
          onClick={() => setFacingMode((m) => (m === "user" ? "environment" : "user"))}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
        >
          <SwitchCamera className="h-4 w-4" />
          Flip
        </button>
      </div>
    </div>
  );
});

export default WebcamPanel;
