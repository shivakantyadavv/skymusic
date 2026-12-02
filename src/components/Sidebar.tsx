import React from "react";
import {
  ChevronRight,
  FolderOpen,
  Heart,
  Home,
  Library,
  ListMusic,
  MonitorSmartphone,
  Search,
  Settings,
  Tv,
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { useSync } from "../context/SyncContext";
import { NavTab } from "../types/music";
import { useTvMode } from "../utils/tvNavigation";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const { playlists, likedTracks, importLocalTracks } = usePlayer();
  const {
    openConnectModal,
    isCloudConnected,
    lanPeers,
    cloudDevices,
  } = useSync();
  const tvMode = useTvMode();
  const onlineCount = new Set([
    ...lanPeers.map((p) => p.deviceId),
    ...cloudDevices.map((d) => d.deviceId),
  ]).size;

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: "Home", icon: <Home className="h-[18px] w-[18px]" /> },
    {
      id: "search",
      label: "Search",
      icon: <Search className="h-[18px] w-[18px]" />,
    },
    {
      id: "library",
      label: "Your Library",
      icon: <Library className="h-[18px] w-[18px]" />,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="h-[18px] w-[18px]" />,
    },
  ];

  const connectionLabel = isCloudConnected
    ? "Cloud sync active"
    : onlineCount > 0
    ? `${onlineCount} device${onlineCount > 1 ? "s" : ""} online`
    : "Pair TV, phone or PC";

  return (
    <aside
      className={`hidden h-full shrink-0 flex-col md:flex ${
        tvMode ? "w-[228px] p-2" : "w-[248px] p-2 lg:w-[276px] lg:p-3"
      }`}
    >
      <div className="sky-panel flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 pb-4 pt-4">
          <img
            src="/skymusic-logo.png"
            alt="Skymusic"
            className="h-10 w-10 shrink-0 rounded-2xl object-cover shadow-lg shadow-[#0EA5E9]/25 ring-1 ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-[17px] font-bold tracking-tight">
                Skymusic
              </h1>
              {tvMode && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  <Tv className="h-2.5 w-2.5" />
                  TV
                </span>
              )}
            </div>
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
              High fidelity audio
            </p>
          </div>
        </div>

        <div className="sky-hairline mx-4" />

        {/* Primary navigation */}
        <nav className="px-3 py-3">
          <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Discover
          </p>

          <div className="space-y-0.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  data-active={active ? "true" : undefined}
                  data-tv-autofocus={active ? "true" : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
                    active
                      ? "bg-[var(--bg-card-hover)] text-[var(--text-primary)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[var(--accent-primary)] shadow-[0_0_10px_var(--accent-glow)]" />
                  )}
                  <span
                    className={`transition-colors ${
                      active
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="sky-hairline mx-4" />

        {/* Library list */}
        <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
          <div className="flex items-center justify-between px-2 pb-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
              Your Library
            </p>
            <button
              type="button"
              onClick={() => {
                importLocalTracks().then(() => onSelectTab("library"));
              }}
              className="sky-icon-btn !h-7 !w-7"
              title="Import local audio files"
              aria-label="Import local audio files"
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => onSelectTab("library")}
              className="group flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#38bdf8] to-[#34d399] text-[#04121c] shadow-sm">
                <Heart className="h-4 w-4 fill-current" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-semibold text-[var(--text-primary)]">
                  Liked Songs
                </span>
                <span className="block text-[10px] text-[var(--text-muted)]">
                  {likedTracks.length} saved track
                  {likedTracks.length === 1 ? "" : "s"}
                </span>
              </span>
            </button>

            {playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => onSelectTab("library")}
                className="group flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[var(--bg-subtle)]"
              >
                {pl.coverImage ? (
                  <img
                    src={pl.coverImage}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-lg object-cover shadow-sm"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                    <ListMusic className="h-3.5 w-3.5" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-[var(--text-primary)]">
                    {pl.name}
                  </span>
                  <span className="block text-[10px] text-[var(--text-muted)]">
                    {pl.tracks.length} track{pl.tracks.length === 1 ? "" : "s"}
                  </span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            ))}

            {playlists.length === 0 && (
              <p className="px-2 py-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
                Create playlists from Your Library. They will appear here.
              </p>
            )}
          </div>
        </div>

        <div className="sky-hairline mx-4" />

        {/* Connection footer */}
        <div className="p-3">
          <button
            type="button"
            onClick={() => openConnectModal("devices")}
            className="group flex w-full items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 text-left transition-all duration-200 hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle-hover)]"
          >
            <span className="sky-icon-btn shrink-0 !h-8 !w-8">
              <MonitorSmartphone
                className={`h-4 w-4 ${
                  isCloudConnected || onlineCount > 0
                    ? "text-[var(--accent-green)]"
                    : ""
                }`}
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-semibold text-[var(--text-primary)]">
                Connect &amp; Sync
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCloudConnected || onlineCount > 0
                      ? "bg-[var(--accent-green)]"
                      : "bg-[var(--text-muted)]"
                  }`}
                />
                <span className="truncate">{connectionLabel}</span>
              </span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
