import { useRef, useState } from "preact/hooks";
import { DiscIcon, UploadIcon, TrashIcon } from "./Icons.jsx";
import { audioApi } from "../api/client.js";

export function ArtworkFrame({ track, cacheBust, onUploadArtwork, onRemoveArtwork }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [busy, setBusy] = useState(false);

  const hasArt = Boolean(track?.has_cover) && !imgError;

  async function handleFile(file) {
    if (!file) return;
    setBusy(true);
    setImgError(false);
    try {
      await onUploadArtwork(file);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleConfirmDelete() {
    setBusy(true);
    try {
      await onRemoveArtwork();
      setConfirmRemove(false);
    } finally {
      setBusy(false);
    }
  }

  const infoText = track?.artwork_info
    ? `${track.artwork_info.format} · ${track.artwork_info.width}×${track.artwork_info.height} · ${track.artwork_info.size_str}`
    : track?.is_folder_cover
      ? "Folder cover image"
      : "No embedded artwork";

  return (
    <div class="artwork-plate-wrap">
      <div
        class={`artwork-frame ${dragOver ? "drag-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer?.files?.[0];
          if (file) handleFile(file);
        }}
      >
        {hasArt ? (
          <img
            src={audioApi.artworkUrl(track.path, cacheBust)}
            alt={`Cover art for ${track.album || track.title}`}
            onError={() => setImgError(true)}
          />
        ) : (
          <div class="artwork-empty">
            <DiscIcon size={32} />
            <span>Drop PNG or JPG cover here</span>
          </div>
        )}
      </div>

      <div class="artwork-actions">
        <span class="artwork-meta">{infoText}</span>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <button
            type="button"
            class="btn"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <UploadIcon size={13} />
            <span>{hasArt ? "Replace Art" : "Add Art"}</span>
          </button>

          {hasArt && !confirmRemove && (
            <button
              type="button"
              class="btn btn-danger"
              disabled={busy}
              onClick={() => setConfirmRemove(true)}
              title="Remove embedded artwork"
              aria-label="Remove embedded artwork"
            >
              <TrashIcon size={13} />
            </button>
          )}

          {confirmRemove && (
            <>
              <button
                type="button"
                class="btn btn-primary"
                disabled={busy}
                onClick={handleConfirmDelete}
              >
                Confirm
              </button>
              <button
                type="button"
                class="btn"
                disabled={busy}
                onClick={() => setConfirmRemove(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
