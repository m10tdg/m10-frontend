import React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { LogLevel } from "@/entities/browseEmAll";

interface LogLevelBadgeProps {
  level: LogLevel;
  label: string;
  size?: "sm" | "md";
}

const LEVEL_COLORS: Record<LogLevel, { bg: string; text: string; border: string; icon: React.ElementType }> = {
  error: { bg: "#FFF5F5", text: "#FA5252", border: "#FFE3E3", icon: AlertCircle },
  warning: { bg: "#FFF9DB", text: "#F59F00", border: "#FFE8A3", icon: AlertTriangle },
  info: { bg: "#EEF2FF", text: "#4263EB", border: "#DBE4FF", icon: Info },
  success: { bg: "#EBFBEE", text: "#2F9E44", border: "#D3F9D8", icon: CheckCircle2 },
};

export function LogLevelBadge({ level, label, size = "sm" }: LogLevelBadgeProps) {
  const config = LEVEL_COLORS[level] ?? LEVEL_COLORS.info;
  const Icon = config.icon;
  const padding = size === "sm" ? "px-2 py-0.5" : "px-3 py-1";
  const fontSize = size === "sm" ? "text-xs" : "text-sm";
  const iconSize = size === "sm" ? "12px" : "14px";

  return (
    <span
      className={`inline-flex items-center gap-1 ${padding} rounded-md border ${fontSize} uppercase whitespace-nowrap`}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        borderColor: config.border,
        fontFamily: "Inter, sans-serif",
        fontWeight: 600,
        letterSpacing: "0.025em",
      }}
    >
      <Icon style={{ width: iconSize, height: iconSize }} />
      {label}
    </span>
  );
}
