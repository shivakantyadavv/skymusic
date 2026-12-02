import React, { useEffect, useState } from "react";
import {
  Download,
  FolderOpen,
  Heart,
  ListMusic,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { TrackRow } from "../components/TrackRow";
import { usePlayer } from "../context/PlayerContext";
import { onTvCardKeyDown, registerBackHandler } from "../utils/tvNavigation";

type LibraryTab = "liked" | "downloaded" | "playlists" | "local";

export const LibraryView: React.FC = () => {
  const {
    likedTracks,
    downloadedTracks,
    removeDownloadedTrack,
    playlists,
    createPlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
    localTracks,
    importLocalTracks,
    playTrack,
  } = usePlayer();

  const [tab, setTab] = useState<LibraryTab>("liked");
  const [newPlName, setNewPlName] = useState("");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null
  );

  const activePlaylist = playlists.find((p) => p.id === selectedPlaylistId);

  useEffect(() => {
    if (!selectedPlaylistId) return;
    return registerBackHandler(() => {
      setSelectedPlaylistId(null);
      return true;
    });
  }, [selectedPlaylistId]);

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlName.trim()) return;
    const created = createPlaylist(newPlName);
    setNewPlName("");
    setSelectedPlaylistId(created.id);
  };

  const tabs: { id: LibraryTab; label: string; count: number }[] = [
    { id: "liked", label: "Liked", count: likedTracks.length },
    { id: "downloaded", label: "Downloaded", count: downloadedTracks.length },
    { id: "playlists", label: "Playlists", count: playlists.length },
    { id: "local", label: "Local files", count: localTracks.length },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Library header */}
      <section className="sky-hero p-5 sm:p-6">
        <div className="relative z-10 flex flex-col gap-4">
          <div>
            <p className="sky-eyebrow">Collection</p>
            <h1 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Your Library
            </h1>
            <p className="mt-2 max-w-xl text-[13px] text-[var(--text-secondary)]">
              Saved songs, offline downloads, playlists and local audio — all in
              one calm place.
            </p>
          </div>

          <div className="sky-no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setTab(item.id);
                    if (item.id !== "playlists") setSelectedPlaylistId(null);
                  }}
                  className={`sky-pill shrink-0 ${
                    active ? "sky-pill-active" : ""
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      active
                        ? "bg-black/10 text-current"
                        : "bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Liked songs */}
      {tab === "liked" && (
        <section className="space-y-4">
          <div className="sky-panel flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38bdf8] to-[#34d399] text-[#04121c] shadow-lg">
                <Heart className="h-6 w-6 fill-current" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-[var(--text-primary)]">
                  Liked Songs
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {likedTracks.length} tracks saved locally
                </p>
              </div>
            </div>
            {likedTracks.length > 0 && (
              <button
                onClick={() => playTrack(likedTracks[0], likedTracks)}
                className="sky-btn-primary px-4 py-2 text-xs"
                title="Play Liked Songs"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play all
              </button>
            )}
          </div>

          {likedTracks.length === 0 ? (
            <div className="sky-panel p-10 text-center text-sm text-[var(--text-secondary)]">
              Tap the heart icon on any track to save it here.
            </div>
          ) : (
            <div className="sky-panel p-2">
              {likedTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  contextList={likedTracks}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Playlists */}
      {tab === "playlists" && (
        <section className="space-y-5">
          <form
            onSubmit={handleCreatePlaylist}
            className="sky-panel flex flex-wrap items-center gap-2 p-3"
          >
            <input
              type="text"
              value={newPlName}
              onChange={(e) => setNewPlName(e.target.value)}
              placeholder="New playlist name..."
              className="min-w-0 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="sky-btn-primary px-4 py-2.5 text-xs"
            >
              <Plus className="h-4 w-4" />
              Create
            </button>
          </form>

          {activePlaylist ? (
            <div className="space-y-4">
              <div className="sky-panel flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <button
                    onClick={() => setSelectedPlaylistId(null)}
                    className="mb-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    &larr; All playlists
                  </button>
                  <h3 className="truncate text-xl font-bold text-[var(--text-primary)]">
                    {activePlaylist.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {activePlaylist.tracks.length} tracks
                  </p>
                </div>
                {activePlaylist.tracks.length > 0 && (
                  <button
                    onClick={() =>
                      playTrack(activePlaylist.tracks[0], activePlaylist.tracks)
                    }
                    className="sky-btn-primary px-4 py-2 text-xs"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play all
                  </button>
                )}
              </div>

              {activePlaylist.tracks.length === 0 ? (
                <p className="sky-panel p-8 text-center text-sm text-[var(--text-secondary)]">
                  This playlist is empty. Click &ldquo;+&rdquo; on any track to
                  add it!
                </p>
              ) : (
                <div className="sky-panel p-2">
                  {activePlaylist.tracks.map((track, idx) => (
                    <div key={track.id} className="flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        <TrackRow
                          track={track}
                          index={idx}
                          contextList={activePlaylist.tracks}
                        />
                      </div>
                      <button
                        onClick={() =>
                          removeTrackFromPlaylist(activePlaylist.id, track.id)
                        }
                        className="sky-icon-btn !h-8 !w-8 shrink-0 hover:!text-red-400"
                        title="Remove from playlist"
                        aria-label="Remove from playlist"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : playlists.length === 0 ? (
            <div className="sky-panel p-10 text-center text-sm text-[var(--text-secondary)]">
              No playlists yet. Create one above!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {playlists.map((pl) => (
                <div
                  key={pl.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPlaylistId(pl.id)}
                  onKeyDown={(e) =>
                    onTvCardKeyDown(e, () => setSelectedPlaylistId(pl.id))
                  }
                  className="sky-card-interactive group flex cursor-pointer items-center gap-3 rounded-2xl p-3"
                >
                  {pl.coverImage ? (
                    <img
                      src={pl.coverImage}
                      alt={pl.name}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover shadow"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                      <ListMusic className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[13px] font-semibold text-[var(--text-primary)]"
                      title={pl.name}
                    >
                      {pl.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {pl.tracks.length} tracks
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(pl.id);
                    }}
                    className="sky-icon-btn !h-8 !w-8 shrink-0 hover:!text-red-400"
                    title="Delete playlist"
                    aria-label={`Delete ${pl.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Downloaded */}
      {tab === "downloaded" && (
        <section className="space-y-4">
          <div className="sky-panel flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#34d399] to-[#38bdf8] text-[#04121c] shadow-lg">
                <Download className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-[var(--text-primary)]">
                  Downloaded offline songs
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {downloadedTracks.length} high-quality tracks saved in
                  Music/Skymusic
                </p>
              </div>
            </div>
            {downloadedTracks.length > 0 && (
              <button
                onClick={() => playTrack(downloadedTracks[0], downloadedTracks)}
                className="sky-btn-primary px-4 py-2 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play all
              </button>
            )}
          </div>

          {downloadedTracks.length === 0 ? (
            <div className="sky-panel p-10 text-center text-sm text-[var(--text-secondary)]">
              No downloaded songs yet. Tap the download icon on any track to save
              HQ offline audio.
            </div>
          ) : (
            <div className="sky-panel p-2">
              {downloadedTracks.map((track, idx) => (
                <div key={track.id} className="flex items-center gap-1">
                  <div className="min-w-0 flex-1">
                    <TrackRow
                      track={track}
                      index={idx}
                      contextList={downloadedTracks}
                    />
                  </div>
                  <button
                    onClick={() => removeDownloadedTrack(track.id)}
                    className="sky-icon-btn !h-8 !w-8 shrink-0 hover:!text-red-400"
                    title="Remove from offline library"
                    aria-label="Remove from offline library"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Local files */}
      {tab === "local" && (
        <section className="space-y-4">
          <div className="sky-panel flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Local music storage
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Select .mp3, .flac, .wav, .ogg or .m4a files from your Windows PC
                or Android device.
              </p>
            </div>
            <button
              onClick={importLocalTracks}
              className="sky-btn-primary px-4 py-2 text-xs"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Add audio files
            </button>
          </div>

          {localTracks.length === 0 ? (
            <div className="sky-panel border border-dashed border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-secondary)]">
              No local audio files loaded yet. Click &ldquo;Add audio files&rdquo;
              above to browse your storage.
            </div>
          ) : (
            <div className="sky-panel p-2">
              {localTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  contextList={localTracks}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
