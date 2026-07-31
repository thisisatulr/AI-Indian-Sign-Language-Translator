import { Copy, Delete, Eraser, Save, Space } from "lucide-react";

interface SentenceBuilderProps {
  tokens: string[];
  onSpace: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onSave?: () => void;
  saving?: boolean;
}

export function SentenceBuilder({
  tokens,
  onSpace,
  onBackspace,
  onClear,
  onSave,
  saving,
}: SentenceBuilderProps) {
  const sentence = tokens.join("").replace(/\s+/g, " ").trimStart();

  return (
    <section className="surface-panel p-6">
      <header className="flex items-center justify-between gap-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Sentence builder
        </h2>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(sentence)}
          disabled={!sentence}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy
        </button>
      </header>

      <p className="mt-4 min-h-24 rounded-xl bg-secondary/60 p-4 font-display text-2xl leading-snug break-words">
        {sentence || <span className="text-muted-foreground/70">Your sentence appears here…</span>}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSpace}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
        >
          <Space className="h-4 w-4" />
          Space
        </button>
        <button
          type="button"
          onClick={onBackspace}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
        >
          <Delete className="h-4 w-4" />
          Backspace
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <Eraser className="h-4 w-4" />
          Clear
        </button>
        {onSave ? (
          <button
            type="button"
            onClick={onSave}
            disabled={!sentence || saving}
            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.02] disabled:opacity-40"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save sentence"}
          </button>
        ) : null}
      </div>
    </section>
  );
}

export default SentenceBuilder;
