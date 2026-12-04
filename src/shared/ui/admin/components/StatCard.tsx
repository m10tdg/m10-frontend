import { TrendingUp, TrendingDown } from "lucide-react";

import { cssVars } from "@/shared/lib/motion";

export function StatCard({
  label, value, delta, deltaLabel, icon: Icon, color,
}: {
  label: string; value: string | number; delta?: number;
  deltaLabel?: string; icon: React.ElementType; color: string;
  /** Kept for API compatibility; the tile tint is now derived from `color` so it works in both themes. */
  bg: string;
}) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div
      className="panel panel-hover spot group overflow-hidden p-5"
      style={cssVars({ "--tone": color })}
    >
      {/* Tone rule along the top edge */}
      <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-[0.18] bg-[var(--tone)] opacity-70 transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />

      <div className="mb-5 flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--tone)_14%,transparent)]">
          <Icon style={{ width: "19px", height: "19px", color }} strokeWidth={1.9} />
        </div>
        {delta !== undefined && (
          <div
            className="num flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium"
            style={{
              color: positive ? "var(--signal-pass)" : "var(--signal-fail)",
              backgroundColor: positive
                ? "color-mix(in oklab, var(--signal-pass) 12%, transparent)"
                : "color-mix(in oklab, var(--signal-fail) 12%, transparent)",
            }}
          >
            {positive ? (
              <TrendingUp style={{ width: "13px", height: "13px" }} />
            ) : (
              <TrendingDown style={{ width: "13px", height: "13px" }} />
            )}
            {Math.abs(delta)}%
          </div>
        )}
      </div>
      <div className="num mb-1.5 text-[1.85rem] font-medium leading-none tracking-[-0.02em] text-ink-1">
        {value}
      </div>
      <div className="text-[13.5px] text-ink-3">{label}</div>
      {deltaLabel && <div className="mt-1 text-xs text-ink-4">{deltaLabel}</div>}
    </div>
  );
}
