import React, { useEffect, useMemo, useState } from "react";
import { MonitorSmartphone } from "lucide-react";
import { BeatFxButton } from "./components/BeatFxButton";
import { BeatVisualizerCanvas } from "./components/BeatVisualizerCanvas";
import { ConnectModal } from "./components/ConnectModal";
import { MobileNav } from "./components/MobileNav";
import { NowPlayingModal } from "./components/NowPlayingModal";
import { PlayerBar } from "./components/PlayerBar";
import { QueueDrawer } from "./components/QueueDrawer";
import { Sidebar } from "./components/Sidebar";
import { UpdateModal } from "./components/UpdateModal";
import { NavigationProvider, useNavigation } from "./context/NavigationContext";
import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import { SyncProvider, useSync } from "./context/SyncContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { getHdAlbumArt, useBeatFxMode } from "./utils/albumArt";
import {
  installSpatialDpadNavigation,
  invokeBackHandlers,
  isTvMode,
  registerBackHandler,
  syncTvRootAttribute,
} from "./utils/tvNavigation";
import { checkForUpdates, UpdateInfo } from "./utils/updater";
import { AlbumDetailView } from "./views/AlbumDetailView";
import { ArtistProfileView } from "./views/ArtistProfileView";
import { HomeView } from "./views/HomeView";
import { LibraryView } from "./views/LibraryView";
import { PlaylistDetailView } from "./views/PlaylistDetailView";
import { SearchView } from "./views/SearchView";
import { SettingsView } from "./views/SettingsView";

const TAB_LABELS: Record<string, string> = {
  home: "Home",
  search: "Search",
  library: "Your Library",
  settings: "Settings",
};

const AppShell: React.FC = () => {
  const { theme } = useTheme();
  const { activeTab, setActiveTab, currentRoute, clearRoutes } = useNavigation();
  const {
    currentTrack,
    isPlaying,
    isNowPlayingOpen,
    setNowPlayingOpen,
    isQueueOpen,
    setQueueOpen,
  } = usePlayer();
  const {
    isConnectOpen,
    closeConnectModal,
    openConnectModal,
    isCloudConnected,
    lanPeers,
    cloudDevices,
  } = useSync();
  const [availableUpdate, setAvailableUpdate] = useState<UpdateInfo | null>(
    null
  );
  const [tvMode, setTvMode] = useState<boolean>(() => syncTvRootAttribute());
  const { beatFxMode } = useBeatFxMode();

  const onlineDeviceCount = useMemo(
    () =>
      new Set([
        ...lanPeers.map((peer) => peer.deviceId),
        ...cloudDevices.map((device) => device.deviceId),
      ]).size,
    [cloudDevices, lanPeers]
  );

  const viewKey = useMemo(() => {
    if (!currentRoute) return activeTab;
    if (currentRoute.type === "playlist") {
      return `playlist-${currentRoute.section.id}`;
    }
    if (currentRoute.type === "artist") {
      return `artist-${currentRoute.artist.id}`;
    }
    return `album-${currentRoute.album.id}`;
  }, [activeTab, currentRoute]);

  const pageLabel = useMemo(() => {
    if (!currentRoute) return TAB_LABELS[activeTab] || "Skymusic";
    if (currentRoute.type === "playlist") return currentRoute.section.title;
    if (currentRoute.type === "artist") return currentRoute.artist.name;
    return currentRoute.album.title;
  }, [activeTab, currentRoute]);

  // Sync TV mode attribute & listen for preference toggles
  useEffect(() => {
    setTvMode(syncTvRootAttribute());
    const onTvChange = () => setTvMode(isTvMode());
    window.addEventListener("skymusic-tv-mode-change", onTvChange);
    const cleanupDpad = installSpatialDpadNavigation();
    return () => {
      window.removeEventListener("skymusic-tv-mode-change", onTvChange);
      cleanupDpad();
    };
  }, []);

  // Register global Android / TV Remote Back stack handler
  useEffect(() => {
    window.__skymusicHandleBack = () => {
      if (availableUpdate) {
        setAvailableUpdate(null);
        return true;
      }
      if (isConnectOpen) {
        closeConnectModal();
        return true;
      }
      if (isQueueOpen) {
        setQueueOpen(false);
        return true;
      }
      if (isNowPlayingOpen) {
        setNowPlayingOpen(false);
        return true;
      }
      if (invokeBackHandlers()) {
        return true;
      }
      if (activeTab !== "home") {
        clearRoutes();
        setActiveTab("home");
        return true;
      }
      return false;
    };

    const unregDefault = registerBackHandler(() => false);
    return () => {
      unregDefault();
      delete window.__skymusicHandleBack;
    };
  }, [
    activeTab,
    availableUpdate,
    clearRoutes,
    closeConnectModal,
    isConnectOpen,
    isNowPlayingOpen,
    isQueueOpen,
    setActiveTab,
    setNowPlayingOpen,
    setQueueOpen,
  ]);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      checkForUpdates().then((info) => {
        if (info?.available) {
          setAvailableUpdate(info);
        }
      });
    }, 2500);

    const interval = setInterval(() => {
      checkForUpdates().then((info) => {
        if (info?.available) {
          setAvailableUpdate(info);
        }
      });
    }, 30 * 60 * 1000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const renderMainContent = () => {
    if (currentRoute) {
      if (currentRoute.type === "playlist") {
        return <PlaylistDetailView section={currentRoute.section} />;
      }
      if (currentRoute.type === "artist") {
        return <ArtistProfileView artist={currentRoute.artist} />;
      }
      if (currentRoute.type === "album") {
        return <AlbumDetailView album={currentRoute.album} />;
      }
    }

    if (activeTab === "home") return <HomeView />;
    if (activeTab === "search") return <SearchView />;
    if (activeTab === "library") return <LibraryView />;
    return <SettingsView onUpdateFound={(info) => setAvailableUpdate(info)} />;
  };

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden"
      style={{
        backgroundColor: "var(--bg-app)",
        color: "var(--text-primary)",
      }}
    >
      {/* Ambient album backdrop — sits behind every surface, never over content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--bg-app)]"
      >
        {currentTrack?.albumArt && (
          <img
            src={getHdAlbumArt(currentTrack.albumArt)}
            alt=""
            className={`h-full w-full scale-110 object-cover object-center blur-[90px] transition-all duration-[1200ms] ${
              isPlaying ? "opacity-35" : "opacity-20"
            }`}
          />
        )}
        <div
          className="absolute inset-0"
          style={{ background: "var(--app-vignette)" }}
        />
        {theme === "glass" && (
          <div className="sky-glass-aurora absolute inset-0 opacity-45 mix-blend-screen" />
        )}
      </div>

      {/* Ambient Beat FX — intentionally behind the interface */}
      {(theme === "dark" || theme === "glass") &&
        !isNowPlayingOpen &&
        !tvMode && (
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-35">
            <BeatVisualizerCanvas mode={beatFxMode} isPlaying={isPlaying} />
          </div>
        )}

      {/* App body */}
      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile top bar — in flow, never overlaps the page */}
          <header
            className="sky-surface mx-2 mt-2 flex shrink-0 items-center justify-between rounded-2xl border px-3 py-2 md:hidden"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/skymusic-logo.png"
                alt="Skymusic"
                className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-lg shadow-[#0EA5E9]/20"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight">
                  Skymusic
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {pageLabel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <BeatFxButton compact />
              <button
                type="button"
                onClick={() => openConnectModal("devices")}
                className="sky-icon-btn relative"
                title="Connect, Sync & Cast"
                aria-label="Connect, Sync and Cast"
              >
                <MonitorSmartphone
                  className={`h-4 w-4 ${
                    isCloudConnected || onlineDeviceCount > 0
                      ? "text-[var(--accent-green)]"
                      : ""
                  }`}
                />
              </button>
            </div>
          </header>

          {/* Desktop status bar — in flow, never sticky over cards */}
          <header className="hidden shrink-0 items-center justify-between gap-4 px-6 pb-1 pt-4 md:flex lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)] shadow-[0_0_10px_var(--accent-glow)]" />
              <span>Skymusic</span>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="truncate text-[var(--text-secondary)]">
                {pageLabel}
              </span>
              {tvMode && (
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[9px] tracking-[0.16em] text-[var(--accent-primary)]">
                  TV
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <BeatFxButton compact />
              <button
                type="button"
                onClick={() => openConnectModal("devices")}
                className="sky-pill"
                title="Connect, Sync & Cast"
              >
                <MonitorSmartphone
                  className={`h-3.5 w-3.5 ${
                    isCloudConnected || onlineDeviceCount > 0
                      ? "text-[var(--accent-green)]"
                      : "text-[var(--accent-primary)]"
                  }`}
                />
                {onlineDeviceCount > 0
                  ? `${onlineDeviceCount} device${onlineDeviceCount > 1 ? "s" : ""}`
                  : "Connect"}
              </button>
            </div>
          </header>

          {/* Scrollable page content with a gentle route transition */}
          <div
            key={viewKey}
            className="sky-page-enter min-h-0 flex-1 overflow-y-auto px-3 pb-8 pt-3 sm:px-5 md:px-6 md:pt-4 lg:px-8"
          >
            <div className="mx-auto w-full max-w-[1480px]">
              {renderMainContent()}
            </div>
          </div>
        </main>
      </div>

      {/* Persistent player + mobile navigation — both live in normal flow */}
      <div className="relative z-10 shrink-0">
        <PlayerBar />
      </div>

      <div className="relative z-10 shrink-0 md:hidden">
        <MobileNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </div>

      {/* Slide-over Queue Drawer */}
      <QueueDrawer />

      {/* Full-Screen Animated Now Playing & Lyrics View */}
      <NowPlayingModal />

      {/* Cross-Device Cloud Sync, TV Pairing & Wi-Fi Connect */}
      <ConnectModal />

      {/* In-App Update Notification Dialog */}
      <UpdateModal
        update={availableUpdate}
        onClose={() => setAvailableUpdate(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <PlayerProvider>
        <SyncProvider>
          <NavigationProvider>
            <AppShell />
          </NavigationProvider>
        </SyncProvider>
      </PlayerProvider>
    </ThemeProvider>
  );
}
