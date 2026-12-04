import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, RefreshCw, ChevronDown, LogOut, User } from 'lucide-react';
import clsx from 'clsx';

import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { tx } from "@/shared/config/translations/adminDashboard";
import type { Lang } from "@/shared/stores/types";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";


export function TopBar({
  lang,
  notifCount,
  onNotifClick,
}: {
  lang: Lang;
  notifCount: number;
  onNotifClick: () => void;
}) {

  const navigate = useNavigate();
  const { setLang } = useLangStore();
  const currentUser = useUserStore((state) => state.currentUser);
  const logout = useUserStore((state) => state.logout);
  const initials = (currentUser?.name ?? "Admin")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = () => {
    logout();
    navigate("/login", { replace: true });
  };
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const langLabels: Record<Lang, string> = { en: "EN", tr: "TR", de: "DE" };

  // Close the profile menu on outside click / Escape.
  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) setProfileOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setProfileOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const iconBtn =
    "relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-strong bg-surface-1 text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink-1 cursor-pointer";

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line px-4 sm:px-6">
      {/* Search */}
      <div className="group relative hidden sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4 transition-colors group-focus-within:text-accent-ink" />
        <input
          type="search"
          placeholder={tx[lang].search}
          className="h-9 w-72 rounded-[10px] border border-line-strong bg-surface-2 pl-9 pr-4 text-sm text-ink-1 outline-none transition-[border-color,box-shadow,width] duration-300 placeholder:text-ink-4 focus:w-80 focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]"
        />
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        {/* Refresh */}
        <button className="group flex h-9 items-center gap-2 rounded-[10px] border border-line-strong bg-surface-1 px-3 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink-1 cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180" />
          <span className="hidden md:inline">{tx[lang].refresh}</span>
        </button>

        {/* Notifications */}
        <button onClick={onNotifClick} className={iconBtn} aria-label="Notifications">
          <Bell className="h-4 w-4" />
          {notifCount > 0 && (
            <span className="num absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-fail px-1 text-[10px] font-medium text-white ring-2 ring-[var(--bg)]">
              {notifCount}
            </span>
          )}
        </button>

        <ThemeToggle />

        {/* Language */}
        <div className="flex gap-0.5 rounded-[10px] border border-line-strong bg-surface-1 p-0.5">
          {(["en", "tr", "de"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={clsx(
                "rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer",
                lang === l ? "bg-ink-1 text-[var(--bg)]" : "text-ink-3 hover:text-ink-1",
              )}
            >
              {langLabels[l]}
            </button>
          ))}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
            className="flex h-9 items-center gap-2 rounded-[10px] border border-line-strong bg-surface-1 pl-1 pr-2 transition-colors hover:bg-surface-2 cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent font-mono text-[11px] font-semibold text-white">
              {initials}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-xs font-medium leading-tight text-ink-1">{currentUser?.name ?? "Admin"}</p>
              <p className="text-[11px] leading-tight text-ink-4">{currentUser?.tenant?.name ?? "System Admin"}</p>
            </div>
            <ChevronDown
              className={clsx("h-3.5 w-3.5 text-ink-4 transition-transform duration-300", profileOpen && "rotate-180")}
            />
          </button>
          <div
            className={clsx(
              "absolute right-0 z-50 mt-2 w-52 origin-top-right overflow-hidden rounded-xl border border-line-strong bg-surface-1 p-1 shadow-[var(--shadow-lift)] transition-all duration-200 ease-out-expo",
              profileOpen ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0",
            )}
          >
            {[
              { label: lang === "tr" ? "Profil" : lang === "de" ? "Profil" : "Profile", icon: User, action: () => navigate("/profile") },
              { label: lang === "tr" ? "Çıkış Yap" : lang === "de" ? "Abmelden" : "Sign Out", icon: LogOut, action: handleSignOut },
            ].map((item, i) => (
              <button
                key={i}
                tabIndex={profileOpen ? 0 : -1}
                onClick={() => { item.action(); setProfileOpen(false); }}
                className={clsx(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                  i === 1 ? "text-ink-2 hover:bg-[color-mix(in_oklab,var(--signal-fail)_10%,transparent)] hover:text-fail" : "text-ink-2 hover:bg-surface-2 hover:text-ink-1",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
