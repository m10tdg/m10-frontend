import { LogOut } from "lucide-react";

import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { BrandMark } from "@/shared/ui/BrandMark";
import type { PlatformOwner } from "@/shared/stores/types";

interface OwnerHeaderProps {
  owner: PlatformOwner | null;
  badge: string;
  signOutLabel: string;
  onSignOut: () => void;
}

export function OwnerHeader({ owner, badge, signOutLabel, onSignOut }: OwnerHeaderProps) {
  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line px-4 sm:px-6">
      <BrandMark subtitle={badge} />

      <div className="flex items-center gap-2">
        {owner && (
          <div className="mr-2 hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-ink-1">{owner.name}</p>
            <p className="text-xs leading-tight text-ink-4">{owner.email}</p>
          </div>
        )}
        <ThemeToggle />
        <LanguageSwitcher />
        <button
          onClick={onSignOut}
          className="flex h-9 items-center gap-2 rounded-[10px] px-3 text-sm text-ink-3 transition-colors hover:bg-[color-mix(in_oklab,var(--signal-fail)_10%,transparent)] hover:text-fail cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden md:inline">{signOutLabel}</span>
        </button>
      </div>
    </header>
  );
}
