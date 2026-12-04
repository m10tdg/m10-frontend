import clsx from "clsx";

/** M10 wordmark: a monospace tile + name. Theme-aware. */
export function BrandMark({
  subtitle = "Test Automation",
  compact = false,
  className,
}: {
  subtitle?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={clsx("flex items-center gap-3", className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink-1 text-[13px] font-semibold tracking-tight text-[var(--bg)] font-mono">
        M10
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-[var(--bg)] bg-pass" />
      </span>
      {!compact && (
        <span className="text-left leading-none">
          <span className="block font-display text-[17px] font-semibold tracking-tight text-ink-1">
            M10 Platform
          </span>
          <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-4">
            {subtitle}
          </span>
        </span>
      )}
    </span>
  );
}
