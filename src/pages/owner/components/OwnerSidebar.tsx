import { NavLink } from "react-router-dom";
import { BadgeCheck, BookOpen, Building2, LayoutDashboard, Mail, Package, Users } from "lucide-react";

import type { OwnerTranslations } from "@/shared/config/translations/owner";

interface OwnerSidebarProps {
  tx: OwnerTranslations["nav"];
}

export function OwnerSidebar({ tx }: OwnerSidebarProps) {
  const items = [
    { to: "/owner", label: tx.overview, icon: LayoutDashboard, end: true },
    { to: "/owner/tenants", label: tx.tenants, icon: Building2, end: false },
    { to: "/owner/plans", label: tx.plans, icon: Package, end: false },
    { to: "/owner/licenses", label: tx.licenses, icon: BadgeCheck, end: false },
    { to: "/owner/owners", label: tx.owners, icon: Users, end: false },
    { to: "/owner/messages", label: tx.messages, icon: Mail, end: false },
    { to: "/owner/blogs", label: tx.blogs, icon: BookOpen, end: false },
  ];

  return (
    <aside className="bg-surface-1 border-b border-line lg:border-b-0 lg:border-r lg:w-60 lg:shrink-0 lg:min-h-[calc(100vh-4rem)]">
      <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-accent-soft text-ink-1 font-medium [&>svg]:text-accent-ink"
                  : "text-ink-3 hover:bg-surface-2 hover:text-ink-1"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
