import { ScanEye, Bot, Activity, GitBranch } from "lucide-react";

// `color` is a theme token; `tag` is a short mono label shown on the card.
export const innovationConfig = [
  { icon: ScanEye, color: "var(--accent)", tag: "visual.diff" },
  { icon: Bot, color: "var(--signal-violet)", tag: "testbot.nl" },
  { icon: Activity, color: "var(--signal-run)", tag: "live.stream" },
  { icon: GitBranch, color: "var(--signal-pass)", tag: "ci.sdk" },
];
