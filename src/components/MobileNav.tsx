import React from "react";
import { Home, Library, Search, Settings } from "lucide-react";
import { NavTab } from "../types/music";

interface MobileNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: "Home", icon: <Home className="h-[18px] w-[18px]" /> },
    {
      id: "search",
      label: "Search",
      icon: <Search className="h-[18px] w-[18px]" />,
    },
    {
      id: "library",
      label: "Library",
      icon: <Library className="h-[18px] w-[18px]" />,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="h-[18px] w-[18px]" />,
    },
  ];

  return (
    <nav
      className="sky-surface flex shrink-0 items-center justify-around gap-1 border-t px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden"
      style={{ borderColor: "var(--border-subtle)" }}
      aria-label="Primary navigation"
    >
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold transition-colors ${
              active
                ? "bg-[var(--bg-subtle)] text-[var(--accent-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                active ? "bg-[var(--accent-soft)]" : ""
              }`}
            >
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
