import React from "react";
import {
  Ban,
  Cloud,
  CloudRain,
  Droplets,
  Sparkles,
  Zap,
} from "lucide-react";
import { useBeatFxMode } from "../utils/albumArt";

interface BeatFxButtonProps {
  compact?: boolean;
}

export const BeatFxButton: React.FC<BeatFxButtonProps> = ({
  compact = false,
}) => {
  const { beatFxMode, cycleBeatFxMode, label } = useBeatFxMode();
  const active = beatFxMode !== "off";
  const iconClass = compact ? "h-3.5 w-3.5" : "h-4 w-4";

  const renderIcon = () => {
    switch (beatFxMode) {
      case "sparks":
        return <Sparkles className={iconClass} />;
      case "rain":
        return <CloudRain className={iconClass} />;
      case "fireflies":
        return <Zap className={iconClass} />;
      case "cloudy":
        return <Cloud className={iconClass} />;
      case "droplets":
        return <Droplets className={iconClass} />;
      case "off":
        return <Ban className={iconClass} />;
    }
  };

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        cycleBeatFxMode();
      }}
      aria-label={`Beat FX: ${label}. Click to change the ambient effect.`}
      title={`Beat FX: ${label} • Click to cycle effects`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border font-bold transition-all ${
        compact ? "px-2 py-1.5 text-[10px]" : "px-3 py-1.5 text-xs"
      } ${
        active
          ? "border-[#0EA5E9]/60 bg-[#0EA5E9]/15 text-[#38bdf8] shadow-[0_0_14px_rgba(14,165,233,0.25)]"
          : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
      }`}
    >
      {renderIcon()}
      {!compact && <span>{label}</span>}
    </button>
  );
};
