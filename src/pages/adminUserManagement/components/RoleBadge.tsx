import type { ManagedUserRole } from "@/features/auth/api";

interface RoleBadgeProps {
  role: ManagedUserRole;
  label: string;
  size?: "sm" | "md";
}

const roleColors: Record<ManagedUserRole, { bg: string; text: string; border: string }> = {
  admin: { bg: "#FFF0F6", text: "#E64980", border: "#FFDEEB" },
  test_engineer: { bg: "#EEF2FF", text: "#4263EB", border: "#DBE4FF" },
  developer: { bg: "#EBFBEE", text: "#0CA678", border: "#C3FAE8" },
  standard_user: { bg: "#F8F9FA", text: "#868E96", border: "#E9ECEF" },
};

export function RoleBadge({ role, label, size = "sm" }: RoleBadgeProps) {
  const colors = roleColors[role] ?? roleColors.standard_user;
  const padding = size === "sm" ? "px-2 py-0.5" : "px-3 py-1";
  const fontSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <span
      className={`inline-flex items-center ${padding} rounded-md border ${fontSize} whitespace-nowrap`}
      style={{ backgroundColor: colors.bg, color: colors.text, borderColor: colors.border, fontFamily: "Inter, sans-serif" }}
    >
      {label}
    </span>
  );
}
