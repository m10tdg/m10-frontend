import type { ReactNode } from "react";
import clsx from "clsx";

import { cssVars as vars } from "@/shared/lib/motion";

/**
 * Lines that slide up from behind a mask when the nearest [data-reveal]
 * ancestor scrolls into view. Pass one node per visual line.
 */
export function MaskLines({ lines, offset = 0 }: { lines: ReactNode[]; offset?: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="mask-line">
          <span style={vars({ "--i": i + offset })}>{line}</span>
        </span>
      ))}
    </>
  );
}

/** Characters that roll up one after another (for counters and short values). */
export function RollText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={clsx("inline-flex", className)} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="roll-char" aria-hidden>
          <span style={vars({ "--i": i })}>{ch === " " ? " " : ch}</span>
        </span>
      ))}
    </span>
  );
}

/** Infinite horizontal strip. Content is duplicated for a seamless loop. */
export function Marquee({
  children,
  seconds = 48,
  reverse = false,
  className,
}: {
  children: ReactNode;
  seconds?: number;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("marquee", reverse && "marquee-reverse", className)}>
      <div className="marquee-track" style={vars({ "--dur": `${seconds}s` })}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
