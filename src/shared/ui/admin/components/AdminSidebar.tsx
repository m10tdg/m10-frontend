import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import clsx from "clsx";

import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { navTranslations } from "@/shared/config/translations/adminDashboard";
import { navItems } from "@/shared/ui/admin/config";
import { BrandMark } from "@/shared/ui/BrandMark";

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export function AdminSidebar({ collapsed, setCollapsed }: AdminSidebarProps) {
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const location = useLocation();
  const tx = navTranslations[lang];
  const currentUser = useUserStore((state) => state.currentUser);
  const logout = useUserStore((state) => state.logout);

  const handleSignOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const tenantName = currentUser?.tenant?.name ?? "Admin";

  return (
    <aside
      className="sticky top-0 z-40 flex h-screen flex-col border-r border-line bg-surface-1 transition-[width,min-width] duration-300 ease-out-expo"
      style={{
        width: collapsed ? "68px" : "248px",
        minWidth: collapsed ? "68px" : "248px",
      }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-line px-4">
        <BrandMark compact={collapsed} subtitle="Admin Panel" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        <div className="space-y-0.5 px-2.5">
          {navItems.map(({ key, icon: Icon, path }) => {
            const isActive =
              path === "/admin"
                ? location.pathname === "/admin"
                : location.pathname.startsWith(path);
            return (
              <button
                key={key}
                onClick={() => navigate(path)}
                title={collapsed ? tx[key] : undefined}
                aria-current={isActive ? "page" : undefined}
                className={clsx(
                  "group relative flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors cursor-pointer",
                  isActive
                    ? "bg-accent-soft text-ink-1"
                    : "text-ink-3 hover:bg-surface-2 hover:text-ink-1",
                )}
              >
                {/* Active rail */}
                <span
                  className={clsx(
                    "absolute -left-2.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent transition-transform duration-300 ease-out-expo",
                    isActive ? "scale-y-100" : "scale-y-0",
                  )}
                />
                <Icon
                  className={clsx(
                    "shrink-0 transition-colors",
                    isActive ? "text-accent-ink" : "text-ink-4 group-hover:text-ink-2",
                  )}
                  style={{ width: "18px", height: "18px" }}
                  strokeWidth={isActive ? 2.1 : 1.8}
                />
                {!collapsed && (
                  <span
                    className={clsx(
                      "overflow-hidden whitespace-nowrap text-[14px]",
                      isActive && "font-medium",
                    )}
                  >
                    {tx[key]}
                  </span>
                )}
                {!collapsed && key === "users" && (
                  <span className="num ml-auto rounded-md border border-line px-1.5 py-px text-[11px] text-ink-3">
                    12
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Tenant badge */}
      {!collapsed && (
        <div className="px-3 pb-3">
          <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_oklab,var(--signal-warn)_16%,transparent)] font-mono text-[11px] font-semibold text-warn">
              {tenantName.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink-1">{tenantName}</p>
              <p className="truncate text-xs text-ink-4">{currentUser?.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="border-t border-line px-2.5 pb-3 pt-3">
        <button
          onClick={handleSignOut}
          title={collapsed ? tx.logout : undefined}
          className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-ink-3 transition-colors hover:bg-[color-mix(in_oklab,var(--signal-fail)_10%,transparent)] hover:text-fail cursor-pointer"
        >
          <LogOut style={{ width: "18px", height: "18px", flexShrink: 0 }} />
          {!collapsed && <span className="text-[14px]">{tx.logout}</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-surface-1 text-ink-3 shadow-[var(--shadow-card)] transition-colors hover:text-ink-1 cursor-pointer"
        aria-label={collapsed ? tx.expand : tx.collapse}
      >
        {collapsed ? (
          <ChevronRight style={{ width: "12px", height: "12px" }} />
        ) : (
          <ChevronLeft style={{ width: "12px", height: "12px" }} />
        )}
      </button>
    </aside>
  );
}
