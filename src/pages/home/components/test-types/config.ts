import { TestTube, Eye, Code, BarChart3, Accessibility, Cpu } from "lucide-react";

// `color` is a theme token so the accents adapt to light/dark.
export const testTypeConfig = [
  { icon: TestTube, color: "var(--accent)" },
  { icon: Eye, color: "var(--signal-violet)" },
  { icon: Code, color: "var(--signal-pass)" },
  { icon: BarChart3, color: "var(--signal-warn)" },
  { icon: Accessibility, color: "#e8618c" },
  { icon: Cpu, color: "var(--signal-run)" },
];
