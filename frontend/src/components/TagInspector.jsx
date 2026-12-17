import { useEffect, useState } from "preact/hooks";
import { CloseIcon } from "./Icons.jsx";
import { ArtworkFrame } from "./ArtworkFrame.jsx";
import { WaveformPlayer } from "./WaveformPlayer.jsx";

const EMPTY_FORM = {
  title: "",
  artist: "",
  album_artist: "",
  album: "",
  year: "",
  track_number: "",
  track_total: "",
  disc_number: "",
  disc_total: "",
  genre: "",
  composer: "",
  comment: "",
};

function toFormValues(data) {
  if (!data) return { ...EMPTY_FORM };
  return {
    title: data.title || "",
    artist: data.artist || "",
    album_artist: data.album_artist || "",
    album: data.album || "",
    year: data.year || "",
    track_number: data.track_number || "",
    track_total: data.track_total || "",
    disc_number: data.disc_number || "",
    disc_total: data.disc_total || "",
    genre: data.genre || "",
    composer: data.composer || "",
    comment: data.comment || "",
  };
}

export function TagInspector({
  track,
  dirTracks,
  loading,
  saving,
  artworkBust,
  peaks,
  isPlayingThis,
  currentTime,
  duration,
  volume,
  muted,
  mobileOpen,
  onCloseMobile,
  onSelectTrack,
  onSave,
  onUploadArtwork,
  onRemoveArtwork,
  onTogglePlay,
  onSeekRatio,
  onVolumeChange,
  onToggleMute,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    setForm(toFormValues(track));
  }, [track]);

  const original = toFormValues(track);
  const changedCount = track
    ? Object.keys(EMPTY_FORM).reduce((acc, k) => (form[k].trim() !== original[k].trim() ? acc + 1 : acc), 0)
    : 0;

  function setField(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function handleRevert() {
    setForm(toFormValues(track));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!track) return;
    const trimmed = {};
    for (const k of Object.keys(EMPTY_FORM)) {
      trimmed[k] = form[k].trim();
    }
    onSave(track.path, trimmed);
  }

  return (
    <aside class={`inspector ${mobileOpen ? "open" : ""}`} aria-label="Track metadata inspector">
      <div class="inspector-header">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <strong style={{ fontSize: "14px" }}>Tag Inspector</strong>
          {changedCount > 0 && (
            <span class="dirty-flag">{changedCount} UNSAVED</span>
          )}
        </div>
        <button
          type="button"
          class="btn-icon mobile-toggle mobile-toggle-inspector"
          onClick={onCloseMobile}
          aria-label="Close inspector"
        >
          <CloseIcon size={15} />
        </button>
      </div>

      {!track && !loading && (
        <div class="inspector-empty">
          <strong>No track selected</strong>
          <span style={{ fontSize: "13px" }}>
            Click any audio track in the table to inspect its cover art, waveform, and ID3/Vorbis tags.
          </span>
        </div>
      )}

      {loading && (
        <div class="inspector-body" aria-busy="true">
          <div class="skeleton-block" style={{ width: "100%", height: "34px" }} />
          <div class="skeleton-block" style={{ width: "100%", height: "200px" }} />
          <div class="skeleton-block" style={{ width: "80%", height: "16px" }} />
          <div class="skeleton-block" style={{ width: "100%", height: "34px" }} />
        </div>
      )}

      {track && !loading && (
        <>
          <form id="tag-inspector-form" class="inspector-body" onSubmit={handleSubmit}>
            {dirTracks.length > 0 && (
              <div class="field">
                <label for="inspector-track-switcher">Active Track</label>
                <select
                  id="inspector-track-switcher"
                  class="track-select"
                  value={track.path}
                  onChange={(e) => onSelectTrack(e.currentTarget.value)}
                >
                  {dirTracks.map((t) => (
                    <option key={t.path} value={t.path}>
                      {t.track_number ? `${String(t.track_number).padStart(2, "0")} · ` : ""}
                      {t.title || t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <ArtworkFrame
              track={track}
              cacheBust={artworkBust}
              onUploadArtwork={onUploadArtwork}
              onRemoveArtwork={onRemoveArtwork}
            />

            <WaveformPlayer
              track={track}
              peaks={peaks}
              isPlaying={isPlayingThis}
              currentTime={isPlayingThis ? currentTime : 0}
              duration={isPlayingThis ? duration : track.duration}
              volume={volume}
              muted={muted}
              onTogglePlay={onTogglePlay}
              onSeekRatio={onSeekRatio}
              onVolumeChange={onVolumeChange}
              onToggleMute={onToggleMute}
            />

            <div class="meta-grid">
              <div class="field span-2">
                <label for="tag-title">Title</label>
                <input
                  id="tag-title"
                  type="text"
                  value={form.title}
                  onInput={(e) => setField("title", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label for="tag-artist">Artist</label>
                <input
                  id="tag-artist"
                  type="text"
                  value={form.artist}
                  onInput={(e) => setField("artist", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label for="tag-album-artist">Album Artist</label>
                <input
                  id="tag-album-artist"
                  type="text"
                  value={form.album_artist}
                  onInput={(e) => setField("album_artist", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label for="tag-album">Album</label>
                <input
                  id="tag-album"
                  type="text"
                  value={form.album}
                  onInput={(e) => setField("album", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label for="tag-year">Year</label>
                <input
                  id="tag-year"
                  type="text"
                  class="mono"
                  value={form.year}
                  onInput={(e) => setField("year", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label>Track / Total</label>
                <div class="split-inputs">
                  <input
                    type="text"
                    class="mono"
                    aria-label="Track number"
                    value={form.track_number}
                    onInput={(e) => setField("track_number", e.currentTarget.value)}
                  />
                  <span class="mono" style={{ color: "var(--ink-muted)" }}>/</span>
                  <input
                    type="text"
                    class="mono"
                    aria-label="Track total"
                    value={form.track_total}
                    onInput={(e) => setField("track_total", e.currentTarget.value)}
                  />
                </div>
              </div>

              <div class="field">
                <label>Disc / Total</label>
                <div class="split-inputs">
                  <input
                    type="text"
                    class="mono"
                    aria-label="Disc number"
                    value={form.disc_number}
                    onInput={(e) => setField("disc_number", e.currentTarget.value)}
                  />
                  <span class="mono" style={{ color: "var(--ink-muted)" }}>/</span>
                  <input
                    type="text"
                    class="mono"
                    aria-label="Disc total"
                    value={form.disc_total}
                    onInput={(e) => setField("disc_total", e.currentTarget.value)}
                  />
                </div>
              </div>

              <div class="field">
                <label for="tag-genre">Genre</label>
                <input
                  id="tag-genre"
                  type="text"
                  value={form.genre}
                  onInput={(e) => setField("genre", e.currentTarget.value)}
                />
              </div>

              <div class="field">
                <label for="tag-composer">Composer</label>
                <input
                  id="tag-composer"
                  type="text"
                  value={form.composer}
                  onInput={(e) => setField("composer", e.currentTarget.value)}
                />
              </div>

              <div class="field span-2">
                <label for="tag-comment">Comment</label>
                <textarea
                  id="tag-comment"
                  value={form.comment}
                  onInput={(e) => setField("comment", e.currentTarget.value)}
                />
              </div>
            </div>
          </form>

          <div class="inspector-footer">
            <button
              type="button"
              class="btn"
              disabled={changedCount === 0 || saving}
              onClick={handleRevert}
            >
              Revert
            </button>
            <button
              type="submit"
              form="tag-inspector-form"
              class="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Tags"}
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
