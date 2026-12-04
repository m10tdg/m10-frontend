import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import clsx from "clsx";

import { useLangStore } from "@/shared/stores/langStore";
import type { Lang } from "@/shared/stores/types";

// ─── Language Selector ────────────────────────────────────────────────────────
const langLabels: Record<Lang, string> = {
  en: "EN",
  tr: "TR",
  de: "DE",
};
const langFull: Record<Lang, string> = {
  en: "English",
  tr: "Türkçe",
  de: "Deutsch",
};

export function LanguageSwitcher() {
  const { lang, setLang } = useLangStore();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex h-9 items-center gap-1.5 rounded-[10px] border border-line-strong bg-surface-1 px-2.5 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink-1 cursor-pointer"
        aria-label="Select language"
        aria-expanded={open}
      >
        <Globe className="h-4 w-4 text-ink-3" />
        <span className="font-mono text-xs font-medium tracking-wide">{langLabels[lang]}</span>
        <ChevronDown
          className={clsx("h-3 w-3 text-ink-4 transition-transform duration-300", open && "rotate-180")}
        />
      </button>
      <div
        className={clsx(
          "absolute right-0 z-50 mt-2 w-44 origin-top-right overflow-hidden rounded-xl border border-line-strong bg-surface-1 p-1 shadow-[var(--shadow-lift)] transition-all duration-200 ease-out-expo",
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0",
        )}
      >
        {(Object.keys(langLabels) as Lang[]).map((l) => (
          <button
            key={l}
            onClick={() => {
              setLang(l);
              setOpen(false);
            }}
            tabIndex={open ? 0 : -1}
            className={clsx(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
              lang === l ? "bg-accent-soft text-ink-1" : "text-ink-2 hover:bg-surface-2",
            )}
          >
            <span className="w-6 font-mono text-xs text-ink-3">{langLabels[l]}</span>
            <span className="flex-1">{langFull[l]}</span>
            {lang === l && <Check className="h-3.5 w-3.5 text-accent-ink" />}
          </button>
        ))}
      </div>
    </div>
  );
}
