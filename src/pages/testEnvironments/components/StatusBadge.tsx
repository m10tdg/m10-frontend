// pages/testEnvironments/components/StatusBadge.tsx
import { useLangStore } from "@/shared/stores/langStore";
import { testEnvTranslations } from "@/shared/config/translations/testEnvironments";

type Props = {
  status: string;
  size?: "sm" | "md";
};

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  passed:    { label: "Passed",    bg: "#EBFBEE", color: "#2F9E44" },
  approved:  { label: "Approved",  bg: "#EBFBEE", color: "#2F9E44" },
  completed: { label: "Completed", bg: "#F1F3F5", color: "#495057" },
  failed:    { label: "Failed",    bg: "#FFF5F5", color: "#E03131" },
  error:     { label: "Error",     bg: "#FFF5F5", color: "#E03131" },
  running:   { label: "Running",   bg: "#EEF2FF", color: "#3B5BDB" },
  queued:    { label: "Queued",    bg: "#F3F0FF", color: "#7048E8" },
  pending:   { label: "Pending",   bg: "#F3F0FF", color: "#7048E8" },
  warning:   { label: "Warning",   bg: "#FFF9DB", color: "#E67700" },
  flaky:     { label: "Flaky",     bg: "#FFF4E6", color: "#D9480F" },
  healed:    { label: "Healed",    bg: "#E3FAFC", color: "#0C8599" },
  new:       { label: "New",       bg: "#E7F5FF", color: "#1971C2" },
  cancelled: { label: "Cancelled", bg: "#F1F3F5", color: "#868E96" },
  skipped:   { label: "Skipped",   bg: "#F1F3F5", color: "#868E96" },
  idle:      { label: "Idle",      bg: "#F8F9FA", color: "#868E96" },
  offline:   { label: "Offline",   bg: "#F1F3F5", color: "#ADB5BD" },
  ready:     { label: "Ready",     bg: "#FFF9DB", color: "#F59F00" },
  active:    { label: "Active",    bg: "#EBFBEE", color: "#2F9E44" },
  UP:        { label: "Up",        bg: "#EBFBEE", color: "#2F9E44" },
  DRAINING:  { label: "Draining",  bg: "#FFF9DB", color: "#E67700" },
  DOWN:      { label: "Down",      bg: "#FFF5F5", color: "#E03131" },
};

export function StatusBadge({ status, size = "sm" }: Props) {
  const { lang } = useLangStore();
  const config = STATUS_MAP[status] ?? { label: status, bg: "#F3F4F6", color: "#6B7280" };
  const label = testEnvTranslations[lang].statuses[status] ?? config.label;
  const padding = size === "md" ? "px-3 py-1" : "px-2 py-0.5";
  const fontSize = size === "md" ? "text-sm" : "text-xs";

  return (
    <span
      className={`${padding} ${fontSize} rounded-full font-medium whitespace-nowrap`}
      style={{ backgroundColor: config.bg, color: config.color, fontFamily: "Inter, sans-serif" }}
    >
      {label}
    </span>
  );
}
