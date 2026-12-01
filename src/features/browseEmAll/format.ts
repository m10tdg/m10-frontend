// Shared helpers for showing BrowseEmAll activity (admin dashboard, logs & reports).
import type { DashboardKind } from "@/entities/browseEmAll";

const ENV_ROUTES = "/admin/test-environments";

/** Where each kind of test opens in Test Environments (append `/<id>`). */
export const DETAIL_ROUTE: Record<DashboardKind, string> = {
  live: `${ENV_ROUTES}/live`,
  compare: `${ENV_ROUTES}/compare`,
  visual: `${ENV_ROUTES}/visual`,
  analytics: `${ENV_ROUTES}/analytics`,
  recorder: `${ENV_ROUTES}/runs`,
};

export function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, "0")}s` : `${seconds}s`;
}

/** Replaces `{key}` placeholders in a translated string. */
export const fill = (template: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template);
