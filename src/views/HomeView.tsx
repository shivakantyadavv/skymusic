import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  ListMusic,
  MonitorSmartphone,
  Play,
  RefreshCw,
  X,
} from "lucide-react";
import {
  DownloadTrackButton,
  QualityBadge,
} from "../components/AudioControlsBadges";
import { useNavigation } from "../context/NavigationContext";
import { usePlayer } from "../context/PlayerContext";
import { useSync } from "../context/SyncContext";
import {
  fetchHomeCatalog,
  fetchPopularArtists,
} from "../services/musicApi";
import { ArtistItem, HomeSection, Track } from "../types/music";
import { getTrackBadgeQuality } from "../utils/audioQuality";
import { formatTime } from "../utils/formatTime";
import { onTvCardKeyDown, useTvMode } from "../utils/tvNavigation";

type HomeChip =
  | "all"
  | "charts"
  | "bollywood"
  | "pakistan"
  | "punjabi"
  | "classics"
  | "artists";

const HOME_CHIPS: { id: HomeChip; label: string; opensPlaylistId?: string }[] = [
  { id: "all", label: "All" },
  { id: "charts", label: "Top 100 India", opensPlaylistId: "top-100-india" },
  { id: "pakistan", label: "Pakistan Hits", opensPlaylistId: "hot-hits-pakistan" },
  { id: "bollywood", label: "Bollywood" },
  { id: "punjabi", label: "Punjabi" },
  { id: "classics", label: "90s & Classics" },
  { id: "artists", label: "Artists" },
];

const ShelfHeader: React.FC<{
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => (
  <div className="flex items-end justify-between gap-3">
    <div className="min-w-0">
      <h3 className="sky-section-title md:text-lg">{title}</h3>
      {subtitle && (
        <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
          {subtitle}
        </p>
      )}
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="sky-pill shrink-0"
      >
        {actionLabel}
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    )}
  </div>
);

export const HomeView: React.FC = () => {
  const {
    playTrack,
    likedTracks,
    recentlyPlayed,
    clearRecentlyPlayed,
    currentTrack,
    currentTrackQuality,
    activeStreamKind,
    atmosPreset,
  } = usePlayer();
  const { openPlaylist, openArtist } = useNavigation();
  const {
    remoteContinueListening,
    resumeContinueListening,
    dismissContinueListening,
    openConnectModal,
    lanPeers,
    cloudDevices,
  } = useSync();
  const onlineDeviceCount = new Set([
    ...lanPeers.map((p) => p.deviceId),
    ...cloudDevices.map((d) => d.deviceId),
  ]).size;

  const tvMode = useTvMode();
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [artists, setArtists] = useState<ArtistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeChip, setActiveChip] = useState<HomeChip>("all");

  const loadCatalog = async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const seedTracks = [...recentlyPlayed, ...likedTracks];
      const [catalog, popArtists] = await Promise.all([
        fetchHomeCatalog({ force, seedTracks }),
        fetchPopularArtists(force),
      ]);
      setSections(catalog);
      setArtists(popArtists);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load music catalog."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCatalog(false);
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const quickPickSections = useMemo(
    () =>
      sections
        .filter((s) => s.id !== "made-for-you")
        .slice(0, likedTracks.length > 0 ? 5 : 6),
    [likedTracks.length, sections]
  );

  const filteredSections = useMemo(() => {
    if (activeChip === "all") return sections;
    if (activeChip === "artists") return [];
    return sections.filter((s) => s.category === activeChip);
  }, [activeChip, sections]);

  const renderTrackCard = (
    track: Track,
    keyId: string,
    contextTracks: Track[]
  ) => {
    const isCurrent = currentTrack?.id === track.id;
    const quality =
      isCurrent && currentTrackQuality
        ? currentTrackQuality
        : getTrackBadgeQuality(track, false, atmosPreset, activeStreamKind);

    return (
      <div
        key={keyId}
        role="button"
        tabIndex={0}
        onClick={() => playTrack(track, contextTracks)}
        onKeyDown={(e) => onTvCardKeyDown(e, () => playTrack(track, contextTracks))}
        className="sky-card-interactive group flex w-[164px] shrink-0 cursor-pointer flex-col rounded-2xl p-2.5 sm:w-[184px]"
      >
        <div className="relative mb-2.5 aspect-square overflow-hidden rounded-xl bg-[var(--bg-subtle)] shadow-lg">
          <img
            src={track.albumArt}
            alt={track.album}
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            loading="lazy"
          />
          {isCurrent && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-green)]" />
              Playing
            </span>
          )}
        </div>

        <p
          className={`line-clamp-2 min-h-[2.5em] text-[13px] font-semibold leading-snug ${
            isCurrent ? "text-[var(--accent-primary)]" : "text-[var(--text-primary)]"
          }`}
          title={track.title}
        >
          {track.title}
        </p>
        <p
          className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]"
          title={track.artist}
        >
          {track.artist}
        </p>

        <div className="mt-2 flex items-center justify-between gap-1.5">
          <QualityBadge quality={quality} compact />
          <div className="flex items-center gap-1">
            {!tvMode && (
              <DownloadTrackButton track={track} size="sm" />
            )}
            <span className="sky-play-fab h-8 w-8 shrink-0">
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderArtistCard = (artist: ArtistItem, gridLayout = false) => (
    <div
      key={`home-art-${artist.id}`}
      role="button"
      tabIndex={0}
      onClick={() => openArtist(artist)}
      onKeyDown={(e) => onTvCardKeyDown(e, () => openArtist(artist))}
      className={`sky-card-interactive group flex cursor-pointer flex-col items-center rounded-2xl p-3 text-center ${
        gridLayout ? "w-full" : "w-[148px] shrink-0 sm:w-[164px]"
      }`}
    >
      <div className="mb-2.5 aspect-square w-20 overflow-hidden rounded-full bg-[var(--bg-subtle)] shadow-lg ring-1 ring-[var(--border-subtle)] sm:w-24">
        <img
          src={artist.image}
          alt={artist.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          loading="lazy"
        />
      </div>
      <p
        className="w-full truncate text-[13px] font-bold text-[var(--text-primary)]"
        title={artist.name}
      >
        {artist.name}
      </p>
      <p className="w-full truncate text-[11px] text-[var(--text-secondary)]">
        {artist.genre || "Artist"}
      </p>
    </div>
  );

  return (
    <div className="space-y-7 pb-6">
      {/* Premium hero / greeting */}
      <section className="sky-hero p-5 sm:p-6 md:p-7">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="sky-eyebrow">Skymusic • High fidelity</p>
            <h1 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl md:text-4xl">
              {greeting()}
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
              India &amp; Pakistan charts, Bollywood, Coke Studio, Punjabi and
              timeless classics — all in one beautifully calm place.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="sky-pill sky-pill-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {sections.length} curated collections
              </span>
              <span className="sky-pill">
                {artists.length} artists
              </span>
              <span className="sky-pill">
                Dolby Atmos ready
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openConnectModal("devices")}
              className="sky-pill"
              title="Sync & Cast to TV or PC"
            >
              <MonitorSmartphone
                className={`h-3.5 w-3.5 ${
                  onlineDeviceCount > 0
                    ? "text-[var(--accent-green)]"
                    : "text-[var(--accent-primary)]"
                }`}
              />
              {onlineDeviceCount > 0
                ? `${onlineDeviceCount} device${onlineDeviceCount > 1 ? "s" : ""}`
                : "Pair TV"}
            </button>
            <button
              onClick={() => loadCatalog(true)}
              disabled={loading || refreshing}
              className="sky-pill disabled:opacity-60"
              title="Mix fresh suggestions"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  loading || refreshing ? "animate-spin" : ""
                }`}
              />
              {refreshing ? "Mixing..." : "Refresh mix"}
            </button>
          </div>
        </div>
      </section>

      {/* Continue listening across devices */}
      {remoteContinueListening?.track && (
        <section className="sky-panel flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <img
              src={remoteContinueListening.track.albumArt}
              alt=""
              className="h-11 w-11 shrink-0 rounded-xl object-cover shadow"
            />
            <div className="min-w-0">
              <p className="sky-eyebrow">
                Continue from {remoteContinueListening.deviceName}
              </p>
              <p className="mt-1 truncate text-sm font-bold text-[var(--text-primary)]">
                {remoteContinueListening.track.title}
                <span className="font-normal text-[var(--text-secondary)]">
                  {" "}
                  • {remoteContinueListening.track.artist}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resumeContinueListening}
              className="sky-btn-primary px-3.5 py-2 text-xs"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Resume {formatTime(remoteContinueListening.position)}
            </button>
            <button
              type="button"
              onClick={dismissContinueListening}
              className="sky-icon-btn !h-8 !w-8"
              aria-label="Dismiss continue listening"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Category chips */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {HOME_CHIPS.map((chip) => {
            const selected = activeChip === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => {
                  if (chip.opensPlaylistId) {
                    const target = sections.find((s) => s.id === chip.opensPlaylistId);
                    if (target) {
                      openPlaylist(target);
                      return;
                    }
                  }
                  setActiveChip(chip.id);
                }}
                className={`sky-pill shrink-0 ${
                  selected ? "sky-pill-active" : ""
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`sk-quick-${idx}`}
                className="sky-panel flex items-center gap-3 p-3"
              >
                <div className="sky-skeleton h-14 w-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="sky-skeleton h-3 w-3/4 rounded-full" />
                  <div className="sky-skeleton h-2.5 w-1/2 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`sk-card-${idx}`}
                className="sky-panel w-[164px] shrink-0 p-2.5 sm:w-[184px]"
              >
                <div className="sky-skeleton mb-2.5 aspect-square rounded-xl" />
                <div className="sky-skeleton mb-1.5 h-3 w-3/4 rounded-full" />
                <div className="sky-skeleton h-2.5 w-1/2 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="sky-panel p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)]">{error}</p>
          <button
            onClick={() => loadCatalog(true)}
            className="sky-btn-primary mt-4 px-4 py-2 text-xs"
          >
            Try again
          </button>
        </div>
      ) : activeChip === "artists" ? (
        <section className="space-y-4">
          <ShelfHeader
            title="India & Pakistan Star Artists"
            subtitle="Open any singer to explore their top songs, albums and related artists."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {artists.map((art) => renderArtistCard(art, true))}
          </div>
        </section>
      ) : (
        <>
          {/* Quick picks */}
          {activeChip === "all" && (
            <section className="space-y-4">
              <ShelfHeader
                title="Made for your moment"
                subtitle="Charts and playlists picked from your listening."
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {quickPickSections.map((sec) => (
                  <div
                    key={sec.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openPlaylist(sec)}
                    onKeyDown={(e) =>
                      onTvCardKeyDown(e, () => openPlaylist(sec))
                    }
                    className="sky-card-interactive group flex cursor-pointer items-center gap-3 rounded-2xl p-2.5 pr-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-subtle)]">
                      <img
                        src={sec.coverImage}
                        alt={sec.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-[13px] font-bold text-[var(--text-primary)]"
                        title={sec.title}
                      >
                        {sec.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                        {sec.tracks.length} songs •{" "}
                        {sec.category === "charts" ? "Official chart" : "Curated"}
                      </p>
                    </div>
                    <span className="sky-play-fab h-8 w-8 shrink-0">
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    </span>
                  </div>
                ))}

                {likedTracks.length > 0 && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      openPlaylist({
                        id: "liked-collection",
                        title: "Liked Songs",
                        subtitle: "Your saved favorite tracks",
                        gradient: "from-[#0EA5E9] to-[#1DB954]",
                        coverImage: likedTracks[0].albumArt,
                        tracks: likedTracks,
                      })
                    }
                    onKeyDown={(e) =>
                      onTvCardKeyDown(e, () =>
                        playTrack(likedTracks[0], likedTracks)
                      )
                    }
                    className="sky-card-interactive group flex cursor-pointer items-center gap-3 rounded-2xl p-2.5 pr-3"
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#34d399] text-[#04121c] shadow-lg">
                      <Play className="h-5 w-5 fill-current" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                        Liked Songs
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                        {likedTracks.length} saved songs
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Recently played */}
          {activeChip === "all" && recentlyPlayed.length > 0 && (
            <section className="space-y-3">
              <ShelfHeader
                title="Recently played"
                subtitle="Jump back into your latest tracks."
                actionLabel="Clear"
                onAction={clearRecentlyPlayed}
              />
              <div className="sky-shelf">
                {recentlyPlayed.map((track) =>
                  renderTrackCard(track, `recent-${track.id}`, recentlyPlayed)
                )}
              </div>
            </section>
          )}

          {/* Popular artists */}
          {activeChip === "all" && artists.length > 0 && (
            <section className="space-y-3">
              <ShelfHeader
                title="Popular artists • India & Pakistan"
                subtitle="Arijit Singh, Vishal Mishra, Atif Aslam, Sonu Nigam, Diljit and more."
                actionLabel="See all"
                onAction={() => setActiveChip("artists")}
              />
              <div className="sky-shelf">
                {artists.map((art) => renderArtistCard(art, false))}
              </div>
            </section>
          )}

          {/* Curated playlists */}
          {activeChip === "all" && sections.length > 0 && (
            <section className="space-y-3">
              <ShelfHeader
                title="Top charts & curated playlists"
                subtitle="Open any collection to browse the full tracklist."
              />
              <div className="sky-shelf">
                {sections
                  .filter((s) => s.id !== "made-for-you")
                  .map((sec) => (
                    <div
                      key={`pl-card-${sec.id}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => openPlaylist(sec)}
                      onKeyDown={(e) =>
                        onTvCardKeyDown(e, () => openPlaylist(sec))
                      }
                      className="sky-card-interactive group w-[164px] shrink-0 cursor-pointer rounded-2xl p-2.5 sm:w-[184px]"
                    >
                      <div className="relative mb-2.5 aspect-square overflow-hidden rounded-xl bg-[var(--bg-subtle)] shadow-lg">
                        <img
                          src={sec.coverImage}
                          alt={sec.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                      </div>
                      <p
                        className="line-clamp-2 min-h-[2.5em] text-[13px] font-bold leading-snug text-[var(--text-primary)]"
                        title={sec.title}
                      >
                        {sec.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-secondary)]">
                        {sec.subtitle}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-1.5">
                        <span className="sky-pill !px-2 !py-1 !text-[10px]">
                          <ListMusic className="h-3 w-3" />
                          {sec.tracks.length}
                        </span>
                        <span className="sky-play-fab h-8 w-8 shrink-0">
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* Filtered / full recommendation shelves */}
          {filteredSections.map((sec) => (
            <section key={sec.id} className="space-y-3">
              <ShelfHeader
                title={sec.title}
                subtitle={sec.subtitle}
                actionLabel={`Open ${sec.tracks.length} songs`}
                onAction={() => openPlaylist(sec)}
              />
              <div className="sky-shelf">
                {sec.tracks
                  .slice(0, 14)
                  .map((track) =>
                    renderTrackCard(track, `${sec.id}-${track.id}`, sec.tracks)
                  )}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
};
