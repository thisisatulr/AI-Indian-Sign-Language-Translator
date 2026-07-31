import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import type Webcam from "react-webcam";
import { AlertTriangle, Pause, Play } from "lucide-react";
import { isApiConfigured, predictSign, saveSentence } from "@/services/api";
import WebcamPanel from "@/components/WebcamPanel";
import PredictionCard from "@/components/PredictionCard";
import SentenceBuilder from "@/components/SentenceBuilder";
import LoadingSpinner from "@/components/LoadingSpinner";
import type { Prediction } from "@/types";

export const Route = createFileRoute("/translator")({
  head: () => ({
    meta: [
      { title: "Live Translator — SignSetu ISL" },
      {
        name: "description",
        content:
          "Point your webcam at your hands and translate Indian Sign Language into text live, with confidence scores and sentence building.",
      },
      { property: "og:title", content: "Live Translator — SignSetu ISL" },
      {
        property: "og:description",
        content: "Real-time Indian Sign Language translation from your webcam.",
      },
    ],
  }),
  component: Translator,
});

const CAPTURE_INTERVAL_MS = 900;
const ACCEPT_THRESHOLD = 0.75;

function Translator() {
  const webcamRef = useRef<Webcam>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [streaming, setStreaming] = useState(true);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tokens, setTokens] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const busyRef = useRef(false);
  const lastLabelRef = useRef<string | null>(null);

  const capture = useCallback(async () => {
    if (busyRef.current) return;
    const shot = webcamRef.current?.getScreenshot();
    if (!shot) return;

    busyRef.current = true;
    setLoading(true);
    try {
      const result = await predictSign(shot);
      if (!result?.label) return;
      setPrediction(result);
      setError(null);
      if (result.confidence >= ACCEPT_THRESHOLD && result.label !== lastLabelRef.current) {
        lastLabelRef.current = result.label;
        setTokens((prev) => [...prev, result.label]);
      }
    } catch {
      setError("Couldn't reach the prediction service. Check your connection and try again.");
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cameraOn || !streaming || !isApiConfigured()) return;
    const id = window.setInterval(capture, CAPTURE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [cameraOn, streaming, capture]);

  const handleSave = async () => {
    const sentence = tokens.join("").trim();
    if (!sentence) return;
    setSaving(true);
    setNotice(null);
    try {
      await saveSentence(sentence);
      setNotice("Sentence saved to your history.");
    } catch {
      setNotice("Could not save the sentence right now.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold sm:text-3xl">
            Live Translator
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Hold each sign steady for about a second.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStreaming((v) => !v)}
          disabled={!cameraOn}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary disabled:opacity-40"
        >
          {streaming ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {streaming ? "Pause" : "Resume"}
        </button>
      </header>

      {!isApiConfigured() && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-muted-foreground">
            No prediction API is configured yet. Set <code>VITE_API_URL</code> in your environment
            to connect the recognition backend — the interface stays fully usable meanwhile.
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <WebcamPanel
            ref={webcamRef}
            active={cameraOn}
            streaming={streaming && cameraOn}
            onToggle={() => setCameraOn((v) => !v)}
          />
          <SentenceBuilder
            tokens={tokens}
            onSpace={() => setTokens((prev) => [...prev, " "])}
            onBackspace={() => setTokens((prev) => prev.slice(0, -1))}
            onClear={() => {
              setTokens([]);
              lastLabelRef.current = null;
            }}
            onSave={handleSave}
            saving={saving}
          />
          {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}
        </div>

        <div className="space-y-6">
          <PredictionCard prediction={prediction} loading={loading} error={error} />
          <section className="surface-panel p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Session status
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Camera</span>
                <span className="font-semibold">{cameraOn ? "On" : "Off"}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Capture rate</span>
                <span className="font-semibold">{(1000 / CAPTURE_INTERVAL_MS).toFixed(1)} fps</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Signs captured</span>
                <span className="font-semibold tabular-nums">
                  {tokens.filter((t) => t.trim()).length}
                </span>
              </li>
            </ul>
            {loading && cameraOn ? (
              <div className="mt-5">
                <LoadingSpinner label="Analysing frame…" />
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
