import React, { useMemo, useState } from "react";
import { ArrowLeft, Clock, Play, Search, Shuffle } from "lucide-react";
import { TrackRow } from "../components/TrackRow";
import { useNavigation } from "../context/NavigationContext";
import { usePlayer } from "../context/PlayerContext";
import { HomeSection } from "../types/music";

interface PlaylistDetailViewProps {
  section: HomeSection;
}

function formatTotalRuntime(totalSecs: number): string {
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.round((totalSecs % 3600) / 60);
  if (hrs > 0) return `${hrs} hr ${mins} min`;
  return `${Math.max(1, mins)} min`;
}

export const PlaylistDetailView: React.FC<PlaylistDetailViewProps> = ({
  section,
}) => {
  const { goBack } = useNavigation();
  const { playTrack } = usePlayer();
  const [filterQuery, setFilterQuery] = useState("");

  const filteredTracks = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return section.tracks;
    return section.tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [filterQuery, section.tracks]);

  const totalSecs = useMemo(
    () => section.tracks.reduce((sum, t) => sum + (t.duration || 0), 0),
    [section.tracks]
  );

  const handleShufflePlay = () => {
    if (filteredTracks.length === 0) return;
    const shuffled = [...filteredTracks].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
  };

  return (
    <div className="space-y-5 pb-6">
      <button
        onClick={goBack}
        data-tv-autofocus="true"
        className="sky-pill"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Playlist hero */}
      <section className="sky-hero p-5 sm:p-6">
        <div
          className={`pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${section.gradient} opacity-25 blur-3xl`}
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end">
          <img
            src={section.coverImage}
            alt={section.title}
            className="h-36 w-36 shrink-0 rounded-2xl object-cover shadow-2xl ring-1 ring-white/10 sm:h-44 sm:w-44"
          />
          <div className="min-w-0 flex-1">
            <p className="sky-eyebrow">
              {section.category === "charts"
                ? "Official chart"
                : "Curated playlist"}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] md:text-4xl">
              {section.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {section.subtitle}
            </p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {section.tracks.length} songs • {formatTotalRuntime(totalSecs)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  filteredTracks.length > 0 &&
                  playTrack(filteredTracks[0], filteredTracks)
                }
                className="sky-btn-primary px-5 py-2.5 text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                Play all
              </button>
              <button
                onClick={handleShufflePlay}
                className="sky-pill !px-4 !py-2.5 !text-sm"
              >
                <Shuffle className="h-4 w-4" />
                Shuffle
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Find in playlist..."
            className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 pl-10 pr-3 text-xs text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
          />
        </div>
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Showing {filteredTracks.length} of {section.tracks.length} tracks
        </span>
      </div>

      {/* Tracklist */}
      <div className="sky-panel p-2">
        <div className="mb-1 hidden items-center gap-3 border-b border-[var(--border-subtle)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)] sm:flex">
          <span className="w-8 text-center">#</span>
          <span className="flex-1">Title &amp; artist</span>
          <span className="flex items-center gap-2 pr-1">
            <span>Actions</span>
            <Clock className="ml-6 h-3.5 w-3.5" />
          </span>
        </div>

        {filteredTracks.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
            No matching songs in this playlist.
          </p>
        ) : (
          filteredTracks.map((track, idx) => (
            <TrackRow
              key={`${section.id}-${track.id}-${idx}`}
              track={track}
              index={idx}
              contextList={filteredTracks}
            />
          ))
        )}
      </div>
    </div>
  );
};
