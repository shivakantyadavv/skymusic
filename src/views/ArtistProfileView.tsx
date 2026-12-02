import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Disc,
  Loader2,
  Play,
  Shuffle,
} from "lucide-react";
import { TrackRow } from "../components/TrackRow";
import { useNavigation } from "../context/NavigationContext";
import { usePlayer } from "../context/PlayerContext";
import { fetchArtistProfile } from "../services/musicApi";
import { ArtistItem, ArtistProfileData } from "../types/music";
import { onTvCardKeyDown, useTvMode } from "../utils/tvNavigation";

interface ArtistProfileViewProps {
  artist: ArtistItem;
}

export const ArtistProfileView: React.FC<ArtistProfileViewProps> = ({
  artist,
}) => {
  const { goBack, openAlbum, openArtist } = useNavigation();
  const { playTrack } = usePlayer();
  const tvMode = useTvMode();

  const [profile, setProfile] = useState<ArtistProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAllSongs, setShowAllSongs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setShowAllSongs(false);
    fetchArtistProfile(artist)
      .then((res) => {
        if (!cancelled) setProfile(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [artist.id, artist.name]);

  const info = profile?.artist || artist;
  const topTracks = profile?.topTracks || [];
  const visibleTracks = showAllSongs ? topTracks : topTracks.slice(0, 15);
  const albums = profile?.albums || [];
  const related = profile?.relatedArtists || [];

  const handleShuffle = () => {
    if (topTracks.length === 0) return;
    const shuffled = [...topTracks].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
  };

  return (
    <div className="space-y-6 pb-8">
      <button
        onClick={goBack}
        data-tv-autofocus="true"
        className="sky-pill"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Artist hero */}
      <section className="sky-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#38bdf8]/30 to-[#34d399]/25 blur-3xl" />
        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-end">
          <img
            src={info.image}
            alt={info.name}
            className="h-36 w-36 shrink-0 rounded-full object-cover shadow-2xl ring-2 ring-white/15 sm:h-44 sm:w-44"
          />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <span className="sky-pill sky-pill-accent">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified artist
            </span>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] md:text-5xl">
              {info.name}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {[
                info.genre,
                info.followers,
                topTracks.length > 0 ? `${topTracks.length} songs loaded` : null,
              ]
                .filter(Boolean)
                .join(" • ")}
            </p>

            {topTracks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  onClick={() => playTrack(topTracks[0], topTracks)}
                  className="sky-btn-primary px-5 py-2.5 text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Play popular
                </button>
                <button
                  onClick={handleShuffle}
                  className="sky-pill !px-4 !py-2.5 !text-sm"
                >
                  <Shuffle className="h-4 w-4" />
                  Shuffle
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="sky-panel flex h-56 flex-col items-center justify-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-primary)]" />
          <p className="text-xs text-[var(--text-secondary)]">
            Loading {info.name}&apos;s top songs, albums &amp; similar artists...
          </p>
        </div>
      ) : (
        <>
          {/* Popular songs */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="sky-section-title md:text-lg">
                  Popular songs
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {topTracks.length} tracks from this artist.
                </p>
              </div>
              {topTracks.length > 15 && (
                <button
                  onClick={() => setShowAllSongs((prev) => !prev)}
                  className="sky-pill"
                >
                  {showAllSongs
                    ? "Show top 15"
                    : `See all ${topTracks.length} songs`}
                </button>
              )}
            </div>

            {topTracks.length === 0 ? (
              <div className="sky-panel p-8 text-center text-sm text-[var(--text-secondary)]">
                No tracks found for {info.name}.
              </div>
            ) : (
              <div className="sky-panel p-2">
                {visibleTracks.map((track, idx) => (
                  <TrackRow
                    key={`art-trk-${track.id}-${idx}`}
                    track={track}
                    index={idx}
                    contextList={topTracks}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Albums */}
          {albums.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Disc className="h-4 w-4 text-[var(--accent-primary)]" />
                <h3 className="sky-section-title md:text-lg">
                  Albums &amp; singles
                </h3>
              </div>

              <div className="sky-shelf">
                {albums.slice(0, tvMode ? 10 : 16).map((alb) => (
                  <div
                    key={alb.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openAlbum(alb)}
                    onKeyDown={(e) => onTvCardKeyDown(e, () => openAlbum(alb))}
                    className="sky-card-interactive group w-[164px] shrink-0 cursor-pointer rounded-2xl p-2.5 sm:w-[184px]"
                  >
                    <img
                      src={alb.image}
                      alt={alb.title}
                      className="mb-2.5 aspect-square w-full rounded-xl object-cover shadow-lg transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <p
                      className="truncate text-[13px] font-semibold text-[var(--text-primary)]"
                      title={alb.title}
                    >
                      {alb.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                      {alb.releaseDate ? alb.releaseDate.slice(0, 4) : "Album"}
                      {alb.trackCount ? ` • ${alb.trackCount} tracks` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related artists */}
          {related.length > 0 && (
            <section className="space-y-3">
              <h3 className="sky-section-title md:text-lg">Fans also like</h3>
              <div className="sky-shelf">
                {related.map((rel) => (
                  <div
                    key={rel.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openArtist(rel)}
                    onKeyDown={(e) => onTvCardKeyDown(e, () => openArtist(rel))}
                    className="sky-card-interactive group flex w-[148px] shrink-0 cursor-pointer flex-col items-center rounded-2xl p-3 text-center sm:w-[164px]"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="mb-2.5 aspect-square w-20 rounded-full object-cover shadow-lg transition-transform duration-500 group-hover:scale-[1.04] sm:w-24"
                      loading="lazy"
                    />
                    <p className="w-full truncate text-[13px] font-semibold text-[var(--text-primary)]">
                      {rel.name}
                    </p>
                    <p className="w-full truncate text-[11px] text-[var(--text-secondary)]">
                      {rel.followers || "Artist"}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
