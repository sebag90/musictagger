import { useRef } from "preact/hooks";
import { PlayIcon, PauseIcon, VolumeIcon } from "./Icons.jsx";
import { formatDuration } from "../api/client.js";

export function WaveformPlayer({
  track,
  peaks,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  onTogglePlay,
  onSeekRatio,
  onVolumeChange,
  onToggleMute,
}) {
  const scrubRef = useRef(null);

  const effectiveDuration = duration > 0 ? duration : (track?.duration || 0);
  const progress = effectiveDuration > 0 ? Math.min(1, Math.max(0, currentTime / effectiveDuration)) : 0;
  const barList = peaks?.length ? peaks : Array.from({ length: 80 }, () => 0.25);
  const playedThreshold = Math.floor(progress * barList.length);

  function handleScrubClick(e) {
    if (!scrubRef.current) return;
    const rect = scrubRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeekRatio(ratio);
  }

  const sampleKhz = track?.sample_rate ? `${(track.sample_rate / 1000).toFixed(1)} kHz` : "";
  const kbps = track?.bitrate ? `${Math.round(track.bitrate / 1000)} kbps` : "";
  const specLine = [track?.extension?.replace(".", "").toUpperCase(), kbps, sampleKhz]
    .filter(Boolean)
    .join(" · ");

  return (
    <div class="player-card">
      <div class="player-top">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <button
            type="button"
            class={`play-btn ${isPlaying ? "active" : ""}`}
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause track" : "Play track"}
          >
            {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
          </button>
          <span class="player-time">
            {formatDuration(currentTime)} / {formatDuration(effectiveDuration)}
          </span>
        </div>

        <span class="mono" style={{ fontSize: "11px", color: "var(--ink-soft)" }}>
          {specLine}
        </span>
      </div>

      <div
        ref={scrubRef}
        class="waveform-scrub"
        role="slider"
        tabIndex={0}
        aria-label="Audio playback position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onClick={handleScrubClick}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") onSeekRatio(Math.min(1, progress + 0.05));
          if (e.key === "ArrowLeft") onSeekRatio(Math.max(0, progress - 0.05));
        }}
      >
        {barList.map((peak, idx) => (
          <div
            key={idx}
            class={`wave-bar ${idx <= playedThreshold && progress > 0 ? "played" : ""}`}
            style={{ height: `${Math.max(12, Math.round(peak * 100))}%` }}
          />
        ))}
      </div>

      <div class="player-bottom">
        <div class="vol-control">
          <button
            type="button"
            class="btn-icon"
            style={{ width: "24px", height: "24px" }}
            onClick={onToggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
          >
            <VolumeIcon muted={muted || volume === 0} size={14} />
          </button>
          <input
            type="range"
            class="vol-slider"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            aria-label="Volume"
            onInput={(e) => onVolumeChange(parseFloat(e.currentTarget.value))}
          />
        </div>
        <span>{track?.channel_mode || ""} {track?.file_size_str ? `· ${track.file_size_str}` : ""}</span>
      </div>
    </div>
  );
}
