import { useCallback, useSyncExternalStore } from "react";

/**
 * Ambient Beat FX modes rendered above the app backdrop.
 * Kept in sync with the 6-mode picker shipped in v2.6.
 */
export type BeatFxMode =
  | "sparks"
  | "rain"
  | "fireflies"
  | "cloudy"
  | "droplets"
  | "off";

export const BEAT_FX_MODES: BeatFxMode[] = [
  "sparks",
  "rain",
  "fireflies",
  "cloudy",
  "droplets",
  "off",
];

export const BEAT_FX_LABELS: Record<BeatFxMode, string> = {
  sparks: "Sparks",
  rain: "Rain",
  fireflies: "Fireflies",
  cloudy: "Cloudy",
  droplets: "Water Droplets",
  off: "Off",
};

const BEAT_FX_STORAGE_KEY = "skymusic.beatFxMode.v1";
const BEAT_FX_CHANGE_EVENT = "skymusic-beat-fx-change";
const DEFAULT_BEAT_FX_MODE: BeatFxMode = "sparks";

function isBeatFxMode(value: unknown): value is BeatFxMode {
  return (
    typeof value === "string" &&
    (BEAT_FX_MODES as string[]).includes(value)
  );
}

let cachedBeatFxMode: BeatFxMode | null = null;

function readBeatFxMode(): BeatFxMode {
  if (cachedBeatFxMode) return cachedBeatFxMode;

  try {
    const saved = localStorage.getItem(BEAT_FX_STORAGE_KEY);
    cachedBeatFxMode = isBeatFxMode(saved) ? saved : DEFAULT_BEAT_FX_MODE;
  } catch {
    cachedBeatFxMode = DEFAULT_BEAT_FX_MODE;
  }

  return cachedBeatFxMode;
}

function writeBeatFxMode(mode: BeatFxMode): void {
  cachedBeatFxMode = mode;

  try {
    localStorage.setItem(BEAT_FX_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable in private mode — keep the in-memory value.
  }

  window.dispatchEvent(new Event(BEAT_FX_CHANGE_EVENT));
}

function subscribeBeatFxMode(onChange: () => void): () => void {
  const handleLocalChange = () => onChange();
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== BEAT_FX_STORAGE_KEY) return;
    cachedBeatFxMode = isBeatFxMode(event.newValue)
      ? event.newValue
      : DEFAULT_BEAT_FX_MODE;
    onChange();
  };

  window.addEventListener(BEAT_FX_CHANGE_EVENT, handleLocalChange);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    window.removeEventListener(BEAT_FX_CHANGE_EVENT, handleLocalChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

export interface BeatFxModeControls {
  beatFxMode: BeatFxMode;
  label: string;
  setBeatFxMode: (mode: BeatFxMode) => void;
  cycleBeatFxMode: () => void;
}

export function useBeatFxMode(): BeatFxModeControls {
  const beatFxMode = useSyncExternalStore(
    subscribeBeatFxMode,
    readBeatFxMode,
    () => DEFAULT_BEAT_FX_MODE
  );

  const setBeatFxMode = useCallback((mode: BeatFxMode) => {
    writeBeatFxMode(mode);
  }, []);

  const cycleBeatFxMode = useCallback(() => {
    const current = readBeatFxMode();
    const currentIndex = BEAT_FX_MODES.indexOf(current);
    const nextIndex = (currentIndex + 1) % BEAT_FX_MODES.length;
    writeBeatFxMode(BEAT_FX_MODES[nextIndex]);
  }, []);

  return {
    beatFxMode,
    label: BEAT_FX_LABELS[beatFxMode],
    setBeatFxMode,
    cycleBeatFxMode,
  };
}

/**
 * Upgrades provider thumbnails (Deezer / iTunes / JioSaavn / YouTube) to their
 * highest practical resolution for the fullscreen blurred backdrop.
 */
export function getHdAlbumArt(url: string): string {
  if (!url) return url;

  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  let hd = trimmed;

  // Deezer: /images/cover/<hash>/500x500-<hash>.jpg -> 1000x1000
  hd = hd.replace(
    /\/\d{2,4}x\d{2,4}-([^/?#]+)\.(jpg|jpeg|png|webp)/i,
    "/1000x1000-$1.$2"
  );

  // Apple Music / iTunes: /100x100bb.jpg -> /1000x1000bb.jpg
  hd = hd.replace(
    /\/\d{2,4}x\d{2,4}(bb|sr)\.(jpg|jpeg|png|webp)/i,
    "/1000x1000$1.$2"
  );

  // JioSaavn: /50x50.jpg or /150x150.jpg -> /500x500.jpg
  hd = hd.replace(
    /\/\d{2,4}x\d{2,4}\.(jpg|jpeg|png|webp)/i,
    "/500x500.$1"
  );

  // YouTube: hqdefault / mqdefault / sddefault -> maxresdefault
  hd = hd.replace(
    /\/(hqdefault|mqdefault|sddefault)\.(jpg|jpeg|png|webp)/i,
    "/maxresdefault.$2"
  );

  return hd;
}
