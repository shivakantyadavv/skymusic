import React, { useState } from "react";
import { Heart, ListPlus, Pause, Play, Plus, User } from "lucide-react";
import { useNavigation } from "../context/NavigationContext";
import { usePlayer } from "../context/PlayerContext";
import { Track } from "../types/music";
import { getTrackBadgeQuality } from "../utils/audioQuality";
import { formatTime } from "../utils/formatTime";
import { DownloadTrackButton, QualityBadge } from "./AudioControlsBadges";

interface TrackRowProps {
  track: Track;
  index: number;
  contextList?: Track[];
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  index,
  contextList,
}) => {
  const {
    currentTrack,
    currentTrackQuality,
    activeStreamKind,
    atmosPreset,
    isPlaying,
    playTrack,
    togglePlay,
    isLiked,
    toggleLike,
    addToQueue,
    playlists,
    addTrackToPlaylist,
  } = usePlayer();
  const { openArtist } = useNavigation();

  const [showMenu, setShowMenu] = useState(false);

  const handleOpenArtist = () => {
    const primaryArtist =
      track.artist.split(/[,&]/)[0].trim() || track.artist;
    openArtist({
      id: track.artistId
        ? `${track.source === "itunes" ? "it" : "dz"}-art-${track.artistId}`
        : `row-art-${primaryArtist}`,
      name: primaryArtist,
      deezerId: track.source === "deezer" ? track.artistId : undefined,
      itunesId: track.source === "itunes" ? track.artistId : undefined,
      image: track.albumArt,
      source: track.source === "itunes" ? "itunes" : "deezer",
    });
  };

  const isCurrent = currentTrack?.id === track.id;
  const liked = isLiked(track.id);
  const badgeQuality =
    isCurrent && currentTrackQuality
      ? currentTrackQuality
      : getTrackBadgeQuality(track, false, atmosPreset, activeStreamKind);

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, contextList);
    }
  };

  return (
    <div
      className={`sky-track-row group relative flex items-center gap-1 rounded-xl px-1 py-1 sm:gap-2 sm:px-2 ${
        isCurrent ? "bg-[var(--bg-subtle)]" : ""
      }`}
    >
      {/* Unified play / title control */}
      <button
        type="button"
        onClick={handlePlay}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-left sm:gap-3"
        aria-label={`${isCurrent && isPlaying ? "Pause" : "Play"} ${track.title}`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
          {isCurrent && isPlaying ? (
            <Pause className="h-4 w-4 text-[var(--accent-primary)]" />
          ) : (
            <>
              <span className="group-hover:hidden">{index + 1}</span>
              <Play className="hidden h-4 w-4 fill-current text-[var(--text-primary)] group-hover:block" />
            </>
          )}
        </span>

        <img
          src={track.albumArt}
          alt={track.album}
          className="h-10 w-10 shrink-0 rounded-lg object-cover shadow sm:h-11 sm:w-11"
          loading="lazy"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p
              className={`truncate text-[13px] font-semibold ${
                isCurrent
                  ? "text-[var(--accent-primary)]"
                  : "text-[var(--text-primary)]"
              }`}
              title={track.title}
            >
              {track.title}
            </p>
            <span className="hidden sm:inline-flex">
              <QualityBadge quality={badgeQuality} compact />
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
            {track.artist}
            <span className="hidden md:inline"> • {track.album}</span>
          </p>
        </div>
      </button>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        <span className="hidden sm:inline-flex">
          <DownloadTrackButton track={track} size="sm" />
        </span>

        <button
          onClick={() => toggleLike(track)}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            liked
              ? "text-[var(--accent-green)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          }`}
          title={liked ? "Remove from Liked" : "Save to Liked"}
          aria-label={liked ? "Remove from Liked" : "Save to Liked"}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
        </button>

        <button
          onClick={() => addToQueue(track)}
          className="hidden h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] md:inline-flex"
          title="Add to Queue"
          aria-label="Add to queue"
        >
          <ListPlus className="h-4 w-4" />
        </button>

        {track.source !== "local" && (
          <button
            onClick={handleOpenArtist}
            className="hidden h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-primary)] lg:inline-flex"
            title={`View ${track.artist.split(/[,&]/)[0].trim()} Profile`}
            aria-label="Open artist profile"
          >
            <User className="h-4 w-4" />
          </button>
        )}

        {playlists.length > 0 && (
          <div className="relative hidden md:block">
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              title="Add to Playlist"
              aria-label="Add to playlist"
              aria-expanded={showMenu}
            >
              <Plus className="h-4 w-4" />
            </button>
            {showMenu && (
              <div
                className="sky-surface-strong absolute right-0 top-9 z-50 w-44 overflow-hidden rounded-xl border border-[var(--border-subtle)] py-1 shadow-2xl"
                onMouseLeave={() => setShowMenu(false)}
              >
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Add to playlist
                </p>
                <div className="max-h-52 overflow-y-auto">
                  {playlists.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => {
                        addTrackToPlaylist(pl.id, track);
                        setShowMenu(false);
                      }}
                      className="block w-full truncate px-3 py-1.5 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle-hover)]"
                    >
                      {pl.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <span className="w-8 text-right text-[10px] tabular-nums text-[var(--text-secondary)] sm:w-10 sm:text-[11px]">
          {formatTime(track.duration)}
        </span>
      </div>
    </div>
  );
};
