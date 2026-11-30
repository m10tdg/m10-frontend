// pages/testEnvironments/lib.ts
// Non-component helpers shared by the Test Environments pages.
import type { BrowserName } from "@/entities/browseEmAll";
import { useLangStore } from "@/shared/stores/langStore";
import { testEnvTranslations } from "@/shared/config/translations/testEnvironments";

export const font = { fontFamily: "Inter, sans-serif" };

export function useT() {
  const { lang } = useLangStore();
  return testEnvTranslations[lang];
}

export const inputCls =
  "w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 bg-white focus:outline-none focus:border-blue-500 transition-colors";

export function formatDuration(ms: number | null | undefined): string {
  if (ms == null) return "–";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function formatDate(iso: string | null | undefined, lang: string): string {
  if (!iso) return "–";
  const locale = lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US";
  return new Date(iso).toLocaleString(locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export const pct = (v: number | null | undefined, digits = 2) => (v == null ? "–" : `${v.toFixed(digits)}%`);

export const BROWSER_LABEL: Record<BrowserName, string> = {
  chrome: "Chrome",
  firefox: "Firefox",
  safari: "Safari",
  edge: "Edge",
};

export const browserList = (names: BrowserName[]) => names.map((b) => BROWSER_LABEL[b] ?? b).join(", ");
