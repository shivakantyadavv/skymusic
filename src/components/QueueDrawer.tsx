import React, { useEffect } from "react";
import { ListMusic, Trash2, X } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { formatTime } from "../utils/formatTime";
import {
  focusPrimaryInScope,
  onTvCardKeyDown,
  useTvMode,
} from "../utils/tvNavigation";

export const QueueDrawer: React.FC = () => {
  const {
    isQueueOpen,
    setQueueOpen,
    currentTrack,
    queue,
    playTrack,
    removeFromQueue,
    clearQueue,
  } = usePlayer();
  const tvMode = useTvMode();

  useEffect(() => {
    if (isQueueOpen && tvMode) {
      const t = window.setTimeout(() => focusPrimaryInScope("queue"), 80);
      return () => window.clearTimeout(t);
    }
  }, [isQueueOpen, tvMode]);

  if (!isQueueOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm"
        onClick={() => setQueueOpen(false)}
        aria-hidden="true"
      />
      <aside
        data-tv-scope="queue"
        role="dialog"
        aria-modal="true"
        aria-label="Play queue"
        className="sky-surface-strong sky-slide-in-right fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l shadow-2xl"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3.5"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <ListMusic className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Play queue
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {queue.length} track{queue.length === 1 ? "" : "s"} up next
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="sky-pill !px-2.5 !py-1.5 !text-[10px]"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setQueueOpen(false)}
              data-tv-autofocus="true"
              className="sky-icon-btn !h-8 !w-8"
              aria-label="Close Queue"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {currentTrack && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Now playing
              </p>
              <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5">
                <img
                  src={currentTrack.albumArt}
                  alt={currentTrack.album}
                  className="h-11 w-11 rounded-lg object-cover shadow"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[var(--accent-primary)]">
                    {currentTrack.title}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">
                    {currentTrack.artist}
                  </p>
                </div>
                <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
                  {formatTime(currentTrack.duration)}
                </span>
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Up next ({queue.length})
            </p>
            {queue.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
                Your queue is empty. Add songs from Search or Home!
              </p>
            ) : (
              <div className="space-y-1">
                {queue.map((track, idx) => (
                  <div
                    key={`${track.id}-${idx}`}
                    className="group flex items-center gap-2 rounded-xl p-2 transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => playTrack(track)}
                      onKeyDown={(e) => onTvCardKeyDown(e, () => playTrack(track))}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg"
                    >
                      <img
                        src={track.albumArt}
                        alt={track.album}
                        className="h-10 w-10 rounded-lg object-cover shadow"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-secondary)]">
                          {track.artist}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromQueue(idx)}
                      className="sky-icon-btn !h-8 !w-8 shrink-0 opacity-70 hover:!text-red-400 group-hover:opacity-100"
                      title="Remove from queue"
                      aria-label="Remove from queue"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
