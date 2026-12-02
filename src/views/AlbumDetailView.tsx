import React, { useEffect, useState } from "react";
import { ArrowLeft, Play, Shuffle, User } from "lucide-react";
import { TrackRow } from "../components/TrackRow";
import { useNavigation } from "../context/NavigationContext";
import { usePlayer } from "../context/PlayerContext";
import { fetchAlbumDetail } from "../services/musicApi";
import { AlbumItem, Track } from "../types/music";

interface AlbumDetailViewProps {
  album: AlbumItem;
}

export const AlbumDetailView: React.FC<AlbumDetailViewProps> = ({ album }) => {
  const { goBack, openArtist } = useNavigation();
  const { playTrack } = usePlayer();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchAlbumDetail(album)
      .then((res) => {
        if (!cancelled) setTracks(res.tracks);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [album.id]);

  const handleShuffle = () => {
    if (tracks.length === 0) return;
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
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

      {/* Album hero */}
      <section className="sky-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#38bdf8]/40 to-[#818cf8]/30 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end">
          <img
            src={album.image}
            alt={album.title}
            className="h-36 w-36 shrink-0 rounded-2xl object-cover shadow-2xl ring-1 ring-white/10 sm:h-44 sm:w-44"
          />
          <div className="min-w-0 flex-1">
            <p className="sky-eyebrow">Album</p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] md:text-4xl">
              {album.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  openArtist({
                    id: `alb-art-${album.artist}`,
                    name: album.artist,
                    image: album.image,
                    source: album.source,
                  })
                }
                className="sky-pill"
              >
                <User className="h-3.5 w-3.5" />
                {album.artist}
              </button>
              {album.releaseDate && (
                <span className="sky-pill">
                  {album.releaseDate.slice(0, 4)}
                </span>
              )}
              <span className="sky-pill">{tracks.length} songs</span>
            </div>

            {tracks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => playTrack(tracks[0], tracks)}
                  className="sky-btn-primary px-5 py-2.5 text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Play album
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
        <div className="sky-panel p-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={`album-sk-${idx}`}
              className="flex items-center gap-3 rounded-xl px-2 py-2"
            >
              <div className="sky-skeleton h-8 w-8 rounded-lg" />
              <div className="sky-skeleton h-10 w-10 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="sky-skeleton h-3 w-1/2 rounded-full" />
                <div className="sky-skeleton h-2.5 w-1/3 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <div className="sky-panel p-8 text-center text-sm text-[var(--text-secondary)]">
          No tracks found in this album.
        </div>
      ) : (
        <div className="sky-panel p-2">
          {tracks.map((track, idx) => (
            <TrackRow
              key={`${album.id}-${track.id}-${idx}`}
              track={track}
              index={idx}
              contextList={tracks}
            />
          ))}
        </div>
      )}
    </div>
  );
};
