import React from "react";
import {
  ChevronUp,
  Heart,
  ListMusic,
  Loader2,
  MonitorSmartphone,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { useSync } from "../context/SyncContext";
import { formatTime } from "../utils/formatTime";
import { AtmosToggleButton, QualityBadge } from "./AudioControlsBadges";

export const PlayerBar: React.FC = () => {
  const {
    currentTrack,
    currentTrackQuality,
    isPlaying,
    isLoadingAudio,
    audioError,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    queue,
    isQueueOpen,
    setQueueOpen,
    setNowPlayingOpen,
    togglePlay,
    playNext,
    playPrev,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    isLiked,
    toggleLike,
  } = usePlayer();
  const {
    openConnectModal,
    lanPeers,
    cloudDevices,
    activeCastTarget,
    isCloudConnected,
  } = useSync();

  const onlineDevicesCount = new Set([
    ...lanPeers.map((p) => p.deviceId),
    ...cloudDevices.map((d) => d.deviceId),
  ]).size;

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volPct = (isMuted ? 0 : volume) * 100;
  const liked = currentTrack ? isLiked(currentTrack.id) : false;

  const playIcon = (size: "sm" | "md") => {
    if (isLoadingAudio) {
      return (
        <Loader2
          className={`${size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} animate-spin`}
        />
      );
    }
    if (isPlaying) {
      return (
        <Pause
          className={`${size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} fill-current`}
        />
      );
    }
    return (
      <Play
        className={`${size === "sm" ? "ml-0.5 h-4 w-4" : "ml-0.5 h-[18px] w-[18px]"} fill-current`}
      />
    );
  };

  return (
    <footer className="shrink-0 px-2 pb-2 pt-1 md:px-3 md:pb-3">
      <div className="sky-panel rounded-2xl px-3 py-2.5 md:px-4">
        {audioError && (
          <div className="mb-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-1.5 text-center text-[11px] font-medium text-red-400">
            {audioError}
          </div>
        )}

        <div className="flex items-center gap-2 md:gap-4">
          {/* Track information */}
          <div className="flex min-w-0 flex-1 items-center gap-2 md:w-[23%] md:flex-none">
            {currentTrack ? (
              <>
                <div
                  onClick={() => setNowPlayingOpen(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setNowPlayingOpen(true);
                    }
                  }}
                  className="group flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl p-1 transition-colors hover:bg-[var(--bg-subtle)]"
                  title="Open Now Playing & Lyrics"
                >
                  <div className="relative shrink-0">
                    <img
                      src={currentTrack.albumArt}
                      alt={currentTrack.album}
                      className="h-10 w-10 rounded-xl object-cover shadow-md md:h-12 md:w-12"
                    />
                    <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/45 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      <ChevronUp className="h-4 w-4 text-white" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p
                        className="truncate text-[13px] font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]"
                        title={currentTrack.title}
                      >
                        {currentTrack.title}
                      </p>
                      {currentTrackQuality && (
                        <span className="hidden sm:inline-flex">
                          <QualityBadge quality={currentTrackQuality} compact />
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]"
                      title={currentTrack.artist}
                    >
                      {currentTrack.artist}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleLike(currentTrack)}
                  className="sky-icon-btn hidden !h-8 !w-8 shrink-0 xl:inline-flex"
                  style={{
                    color: liked
                      ? "var(--accent-green)"
                      : "var(--text-secondary)",
                  }}
                  aria-label={liked ? "Remove from Liked" : "Save to Liked"}
                  title={liked ? "Remove from Liked" : "Save to Liked"}
                >
                  <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)] md:h-12 md:w-12">
                  <ListMusic className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                    Nothing playing
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                    Pick a track to start
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Desktop transport + seek */}
          <div className="hidden min-w-0 flex-1 flex-col items-center gap-1.5 md:flex">
            <div className="flex items-center gap-1.5 lg:gap-2.5">
              <button
                onClick={toggleShuffle}
                className="sky-icon-btn hidden !h-8 !w-8 lg:inline-flex"
                style={{
                  color: shuffle
                    ? "var(--accent-primary)"
                    : "var(--text-secondary)",
                }}
                title="Shuffle"
                aria-label="Shuffle"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={playPrev}
                disabled={!currentTrack}
                className="sky-icon-btn !h-9 !w-9 disabled:opacity-40"
                title="Previous"
                aria-label="Previous track"
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>

              <button
                onClick={togglePlay}
                disabled={!currentTrack || isLoadingAudio}
                className="sky-play-fab h-10 w-10 disabled:opacity-40"
                title={isPlaying ? "Pause" : "Play"}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {playIcon("md")}
              </button>

              <button
                onClick={playNext}
                disabled={!currentTrack}
                className="sky-icon-btn !h-9 !w-9 disabled:opacity-40"
                title="Next"
                aria-label="Next track"
              >
                <SkipForward className="h-4 w-4 fill-current" />
              </button>

              <button
                onClick={cycleRepeat}
                className="sky-icon-btn hidden !h-8 !w-8 lg:inline-flex"
                style={{
                  color:
                    repeat !== "off"
                      ? "var(--accent-green)"
                      : "var(--text-secondary)",
                }}
                title={`Repeat: ${repeat}`}
                aria-label={`Repeat: ${repeat}`}
              >
                {repeat === "one" ? (
                  <Repeat1 className="h-3.5 w-3.5" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex w-full items-center gap-2">
              <span className="w-9 text-right text-[10px] tabular-nums text-[var(--text-secondary)]">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.5}
                data-tv-step={10}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                disabled={!currentTrack}
                aria-label="Playback position"
                className="sky-range min-w-0 flex-1"
                style={{
                  background: `linear-gradient(to right, var(--accent-primary) ${progressPct}%, var(--range-track-bg) ${progressPct}%)`,
                  height: "4px",
                  borderRadius: "9999px",
                }}
              />
              <span className="w-9 text-[10px] tabular-nums text-[var(--text-secondary)]">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Mobile transport */}
          <div className="flex shrink-0 items-center gap-0.5 md:hidden">
            <button
              onClick={playPrev}
              disabled={!currentTrack}
              className="sky-icon-btn !h-8 !w-8 disabled:opacity-40"
              aria-label="Previous track"
            >
              <SkipBack className="h-3.5 w-3.5 fill-current" />
            </button>
            <button
              onClick={togglePlay}
              disabled={!currentTrack || isLoadingAudio}
              className="sky-play-fab h-9 w-9 disabled:opacity-40"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {playIcon("sm")}
            </button>
            <button
              onClick={playNext}
              disabled={!currentTrack}
              className="sky-icon-btn !h-8 !w-8 disabled:opacity-40"
              aria-label="Next track"
            >
              <SkipForward className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>

          {/* Utilities */}
          <div className="hidden shrink-0 items-center justify-end gap-1.5 md:flex md:w-[23%] xl:w-[26%]">
            <span className="hidden lg:inline-flex">
              <AtmosToggleButton compact />
            </span>
            <button
              type="button"
              onClick={() => openConnectModal("devices")}
              className="sky-icon-btn !h-9 !w-9"
              style={{
                color:
                  activeCastTarget || isCloudConnected || onlineDevicesCount > 0
                    ? "var(--accent-green)"
                    : "var(--text-secondary)",
              }}
              title={
                activeCastTarget
                  ? `Connected to ${activeCastTarget.deviceName}`
                  : "Connect to TV / Sync Devices"
              }
              aria-label="Connect to TV or sync devices"
            >
              <MonitorSmartphone className="h-4 w-4" />
            </button>
            <button
              onClick={() => setQueueOpen(!isQueueOpen)}
              className="sky-icon-btn !h-9 !w-9"
              style={{
                color: isQueueOpen
                  ? "var(--accent-primary)"
                  : "var(--text-secondary)",
              }}
              title={`Queue${queue.length > 0 ? ` • ${queue.length} tracks` : ""}`}
              aria-label="Open queue"
            >
              <ListMusic className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-1.5 xl:flex">
              <button
                onClick={toggleMute}
                className="sky-icon-btn !h-8 !w-8"
                title={isMuted ? "Unmute" : "Mute"}
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                data-tv-step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="sky-range w-20"
                style={{
                  background: `linear-gradient(to right, var(--accent-green) ${volPct}%, var(--range-track-bg) ${volPct}%)`,
                  height: "4px",
                  borderRadius: "9999px",
                }}
              />
            </div>
          </div>
        </div>

        {/* Mobile seek */}
        <div className="mt-2 flex items-center gap-2 md:hidden">
          <span className="w-8 text-right text-[10px] tabular-nums text-[var(--text-secondary)]">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.5}
            value={currentTime}
            onChange={(e) => seekTo(Number(e.target.value))}
            disabled={!currentTrack}
            aria-label="Playback position"
            className="sky-range min-w-0 flex-1"
            style={{
              background: `linear-gradient(to right, var(--accent-primary) ${progressPct}%, var(--range-track-bg) ${progressPct}%)`,
              height: "3px",
              borderRadius: "9999px",
            }}
          />
          <span className="w-8 text-[10px] tabular-nums text-[var(--text-secondary)]">
            {formatTime(duration)}
          </span>
        </div>
      </div>
    </footer>
  );
};
