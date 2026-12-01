import type { DashboardKind } from "@/entities/browseEmAll";

const COLORS: Record<DashboardKind, string> = {
  live: "#EEF2FF",
  compare: "#E7F5FF",
  visual: "#F3F0FF",
  analytics: "#E3FAFC",
  recorder: "#FFF9DB",
};

export function TypeBadge({ kind, label }: { kind: DashboardKind; label: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-md text-xs text-gray-600"
      style={{ backgroundColor: COLORS[kind] ?? "#F3F4F6", fontFamily: "Inter, sans-serif" }}
    >
      {label}
    </span>
  );
}
