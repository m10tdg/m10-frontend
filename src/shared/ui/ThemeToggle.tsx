import { Moon, Sun } from "lucide-react";
import clsx from "clsx";

import { useAppStore } from "@/shared/stores/app-store";
import { useLangStore } from "@/shared/stores/langStore";

const LABELS = {
  en: { toDark: "Switch to dark theme", toLight: "Switch to light theme" },
  tr: { toDark: "Koyu temaya geç", toLight: "Açık temaya geç" },
  de: { toDark: "Zum dunklen Design wechseln", toLight: "Zum hellen Design wechseln" },
};

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  const lang = useLangStore((state) => state.lang);
  const isDark = theme === "dark";
  const label = isDark ? LABELS[lang].toLight : LABELS[lang].toDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={clsx(
        "relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line-strong bg-surface-1 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink-1 cursor-pointer",
        className,
      )}
    >
      <Sun
        aria-hidden
        className={clsx(
          "absolute h-[17px] w-[17px] transition-all duration-500 ease-out-expo",
          isDark ? "translate-y-0 rotate-0 opacity-100" : "translate-y-6 -rotate-90 opacity-0",
        )}
      />
      <Moon
        aria-hidden
        className={clsx(
          "absolute h-[16px] w-[16px] transition-all duration-500 ease-out-expo",
          isDark ? "-translate-y-6 rotate-90 opacity-0" : "translate-y-0 rotate-0 opacity-100",
        )}
      />
    </button>
  );
}
