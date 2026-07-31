import { cn } from "@/lib/utils";

export function LoadingSpinner({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)} role="status" aria-live="polite">
      <span className="relative flex h-6 w-6 shrink-0">
        <span className="absolute inset-0 rounded-full border-2 border-border" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </span>
      {label ? <span className="text-sm text-muted-foreground">{label}</span> : null}
      <span className="sr-only">Loading</span>
    </div>
  );
}

export default LoadingSpinner;
