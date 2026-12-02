import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Cloud,
  Disc3,
  FolderOpen,
  Loader2,
  MonitorSmartphone,
  Moon,
  Music2,
  Palette,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  Tv,
  Wifi,
} from "lucide-react";
import { ATMOS_PRESETS } from "../audio/spatialAudio";
import { AtmosToggleButton } from "../components/AudioControlsBadges";
import { usePlayer } from "../context/PlayerContext";
import { useSync } from "../context/SyncContext";
import { ThemeMode, useTheme } from "../context/ThemeContext";
import { clearYoutubeCache } from "../services/youtubeResolver";
import {
  getTvModePreference,
  isNativeAndroidTv,
  setTvModePreference,
  TvModePreference,
  useTvMode,
} from "../utils/tvNavigation";
import {
  checkForUpdates,
  formatShortVersion,
  getCurrentAppVersion,
  UpdateInfo,
} from "../utils/updater";

interface SettingsViewProps {
  onUpdateFound?: (info: UpdateInfo) => void;
}

interface ThemeOption {
  id: ThemeMode;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "dark",
    label: "Dark mode",
    description: "Deep slate & charcoal",
    icon: Moon,
  },
  {
    id: "light",
    label: "Light mode",
    description: "Crisp daylight contrast",
    icon: Sun,
  },
  {
    id: "glass",
    label: "Glass effect",
    description: "Frosted aurora & blur",
    icon: Sparkles,
  },
];

const SettingsSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon, title, description, action, children }) => (
  <section className="sky-panel p-4 sm:p-5">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
            {title}
          </h3>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  onUpdateFound,
}) => {
  const {
    likedTracks,
    downloadedTracks,
    playlists,
    localTracks,
    atmosPreset,
    setAtmosPreset,
    importLocalTracks,
    clearQueue,
  } = usePlayer();
  const { theme, setTheme } = useTheme();
  const {
    deviceName,
    isCloudConnected,
    cloudLinkedEmail,
    cloudStatus,
    lanPeers,
    lanSelfInfo,
    openConnectModal,
    syncCloudNow,
    signOutCloud,
  } = useSync();
  const tvMode = useTvMode();
  const [tvPref, setTvPref] = useState<TvModePreference>(() => getTvModePreference());
  const [notice, setNotice] = useState<string | null>(null);
  const [appVersion, setAppVersion] = useState("1.0.0");
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  useEffect(() => {
    getCurrentAppVersion().then(setAppVersion);
  }, []);

  const handleClearCache = () => {
    clearYoutubeCache();
    clearQueue();
    setNotice("Audio stream cache & play queue cleared.");
  };

  const handleCheckUpdates = async () => {
    setCheckingUpdate(true);
    setUpdateMsg(null);
    try {
      const info = await checkForUpdates();
      if (info?.available) {
        onUpdateFound?.(info);
      } else {
        setUpdateMsg(
          `You are on the latest version (${formatShortVersion(appVersion)}).`
        );
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      {/* Header */}
      <section className="sky-hero p-5 sm:p-6">
        <div className="relative z-10">
          <p className="sky-eyebrow">Preferences</p>
          <h1 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 max-w-xl text-[13px] text-[var(--text-secondary)]">
            Fine-tune the look, sound and sync behaviour of your Skymusic
            experience.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="sky-pill sky-pill-accent">
              {theme === "glass" ? "Glass theme" : theme === "light" ? "Light theme" : "Dark theme"}
            </span>
            <span className="sky-pill">
              {atmosPreset === "off" ? "Atmos off" : `Atmos ${atmosPreset}`}
            </span>
            <span className="sky-pill">
              {tvMode ? "TV mode" : "Standard mode"}
            </span>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <SettingsSection
        icon={<Palette className="h-5 w-5" />}
        title="Appearance & theme"
        description="Switch instantly between dark, light and frosted glassmorphism."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = theme === opt.id;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                aria-pressed={selected}
                className={`group flex flex-col overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300 ${
                  selected
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent-glow)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {opt.id === "dark" && (
                  <div className="mb-3 h-20 w-full overflow-hidden rounded-xl border border-white/10 bg-[#0f1215] p-2">
                    <div className="flex h-full gap-1.5">
                      <div className="w-1/4 rounded bg-[#161a1f] p-1">
                        <div className="mb-1 h-1.5 w-3/4 rounded-full bg-[#0EA5E9]" />
                        <div className="h-1 w-full rounded-full bg-white/15" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between rounded bg-[#161a1f] p-1.5">
                        <div className="flex items-center justify-between">
                          <div className="h-1.5 w-10 rounded-full bg-white/75" />
                          <div className="h-2.5 w-2.5 rounded-full bg-[#1DB954]" />
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <div className="h-5 rounded bg-[#222830]" />
                          <div className="h-5 rounded bg-[#222830]" />
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#0EA5E9]/70" />
                      </div>
                    </div>
                  </div>
                )}

                {opt.id === "light" && (
                  <div className="mb-3 h-20 w-full overflow-hidden rounded-xl border border-[#cbd5e1] bg-[#f4f6f9] p-2">
                    <div className="flex h-full gap-1.5">
                      <div className="w-1/4 rounded border border-[#e2e8f0] bg-white p-1">
                        <div className="mb-1 h-1.5 w-3/4 rounded-full bg-[#0EA5E9]" />
                        <div className="h-1 w-full rounded-full bg-slate-300" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between rounded border border-[#e2e8f0] bg-white p-1.5">
                        <div className="flex items-center justify-between">
                          <div className="h-1.5 w-10 rounded-full bg-slate-800" />
                          <div className="h-2.5 w-2.5 rounded-full bg-[#1DB954]" />
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <div className="h-5 rounded border border-slate-200 bg-slate-100" />
                          <div className="h-5 rounded border border-slate-200 bg-slate-100" />
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#0EA5E9]" />
                      </div>
                    </div>
                  </div>
                )}

                {opt.id === "glass" && (
                  <div
                    className="relative mb-3 h-20 w-full overflow-hidden rounded-xl border border-white/25 p-2"
                    style={{
                      background:
                        "radial-gradient(circle at 20% 25%, #0EA5E9 0%, #4338ca 48%, #0f172a 100%)",
                    }}
                  >
                    <div className="flex h-full gap-1.5">
                      <div className="w-1/4 rounded border border-white/20 bg-white/15 p-1 backdrop-blur-sm">
                        <div className="mb-1 h-1.5 w-3/4 rounded-full bg-sky-300" />
                        <div className="h-1 w-full rounded-full bg-white/30" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between rounded border border-white/20 bg-white/10 p-1.5 backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                          <div className="h-1.5 w-10 rounded-full bg-white/85" />
                          <div className="h-2.5 w-2.5 rounded-full bg-[#1DB954]" />
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <div className="h-5 rounded border border-white/15 bg-white/15" />
                          <div className="h-5 rounded border border-white/15 bg-white/15" />
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#1DB954]" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        selected
                          ? "text-[var(--accent-primary)]"
                          : "text-[var(--text-secondary)]"
                      }`}
                    />
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {opt.label}
                    </span>
                  </div>
                  {selected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--bg-app)] shadow">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </SettingsSection>

      {/* Audio engine */}
      <SettingsSection
        icon={<Music2 className="h-5 w-5" />}
        title="Audio playback & Dolby Atmos"
        description="Real-time Web Audio HRTF stereo widening, studio convolver, multi-band EQ and soft dynamics leveling."
        action={<AtmosToggleButton />}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ATMOS_PRESETS.map((preset) => {
            const active = atmosPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAtmosPreset(preset.id)}
                className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-glow)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {preset.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {preset.description}
                  </p>
                </div>
                {active && (
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--bg-app)]">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </SettingsSection>

      {/* TV mode */}
      <SettingsSection
        icon={<Tv className="h-5 w-5" />}
        title="TV remote & D-Pad mode"
        description={
          isNativeAndroidTv()
            ? "Android TV hardware detected — D-Pad focus rings, Back navigation and media keys are active."
            : "Enable 10-foot D-Pad focus rings and arrow-key navigation for TVs and remotes."
        }
        action={
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
              tvMode
                ? "bg-[var(--accent-green)]/15 text-[var(--accent-green)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            {tvMode ? "TV mode active" : "Standard mode"}
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              { id: "auto", label: "Auto detect" },
              { id: "on", label: "Force TV mode" },
              { id: "off", label: "Touch / mouse" },
            ] as const
          ).map((opt) => {
            const active = tvPref === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTvPref(opt.id);
                  setTvModePreference(opt.id);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
          Remote controls: D-Pad moves focus • OK selects or scrubs sliders •
          Media play/next/prev work globally • Back closes overlays.
        </p>
      </SettingsSection>

      {/* Cloud sync */}
      <SettingsSection
        icon={<MonitorSmartphone className="h-5 w-5" />}
        title="Cloud sync, TV pairing & Wi-Fi cast"
        description="Sync liked songs, playlists, recently played, theme and Dolby Atmos across Windows, Android and TV — plus cast songs over Wi-Fi."
        action={
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isCloudConnected
                ? "bg-[var(--accent-green)]/15 text-[var(--accent-green)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            {isCloudConnected ? "Cloud synced" : "Local only"}
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Cloud className="h-4 w-4 text-[var(--accent-green)]" />
              {isCloudConnected
                ? cloudLinkedEmail || "Synced room"
                : "Not signed in"}
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Device: {deviceName} • Status: {cloudStatus}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Wifi className="h-4 w-4 text-[var(--accent-primary)]" />
              Wi-Fi Direct ({lanPeers.length} online)
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              {lanSelfInfo?.ip && lanSelfInfo.ip !== "127.0.0.1"
                ? `Address ${lanSelfInfo.ip}:${lanSelfInfo.port}`
                : "Discovery active on local Wi-Fi"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openConnectModal("cloud")}
            className="sky-btn-primary px-4 py-2 text-xs"
          >
            <Cloud className="h-3.5 w-3.5" />
            {isCloudConnected ? "Pair TV / Account" : "Sign in or pair TV"}
          </button>
          <button
            type="button"
            onClick={() => openConnectModal("devices")}
            className="sky-pill !px-4 !py-2 !text-xs"
          >
            <Wifi className="h-3.5 w-3.5" />
            Wi-Fi sync &amp; cast
          </button>
          {isCloudConnected && (
            <>
              <button
                type="button"
                onClick={() => syncCloudNow().catch(() => {})}
                className="sky-pill !px-4 !py-2 !text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync now
              </button>
              <button
                type="button"
                onClick={() => signOutCloud().catch(() => {})}
                className="sky-pill !px-4 !py-2 !text-xs hover:!text-red-400"
              >
                Unlink
              </button>
            </>
          )}
        </div>
      </SettingsSection>

      {/* Local music */}
      <SettingsSection
        icon={<FolderOpen className="h-5 w-5" />}
        title="Local music files"
        description={`Play offline .mp3, .flac, .wav, .ogg and .m4a files stored on your device (${localTracks.length} loaded).`}
        action={
          <button
            onClick={importLocalTracks}
            className="sky-btn-primary px-4 py-2 text-xs"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Import audio
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: "Liked songs", value: likedTracks.length },
            { label: "Downloaded", value: downloadedTracks.length },
            { label: "Playlists", value: playlists.length },
            { label: "Local files", value: localTracks.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 text-center"
            >
              <p className="text-lg font-bold text-[var(--text-primary)]">
                {stat.value}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={handleClearCache}
          className="sky-pill mt-3 !px-4 !py-2 !text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Clear stream cache &amp; queue
        </button>

        {notice && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl border border-[var(--accent-green)]/25 bg-[var(--accent-green)]/10 px-3 py-2 text-xs font-medium text-[var(--accent-green)]">
            <Trash2 className="h-3.5 w-3.5" />
            {notice}
          </p>
        )}
      </SettingsSection>

      {/* Updates */}
      <SettingsSection
        icon={<Disc3 className="h-5 w-5" />}
        title={`Skymusic ${formatShortVersion(appVersion)}`}
        description="Cross-platform music player for Windows and Android (com.skymusic.app)."
        action={
          <button
            onClick={handleCheckUpdates}
            disabled={checkingUpdate}
            className="sky-btn-primary px-4 py-2 text-xs disabled:opacity-60"
          >
            {checkingUpdate ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                Check for updates
              </>
            )}
          </button>
        }
      >
        {updateMsg && (
          <p className="flex items-center gap-1.5 rounded-xl border border-[var(--accent-green)]/25 bg-[var(--accent-green)]/10 px-3 py-2 text-xs font-medium text-[var(--accent-green)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {updateMsg}
          </p>
        )}
      </SettingsSection>
    </div>
  );
};
