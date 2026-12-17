import {
  FolderIcon,
  PlayIcon,
  PauseIcon,
  EditIcon,
  RenameIcon,
  MoveIcon,
  TrashIcon,
  DiscIcon,
  UploadIcon,
  PlusIcon,
} from "./Icons.jsx";
import { audioApi, formatDuration } from "../api/client.js";

export function TrackTable({
  loading,
  directories,
  files,
  selectedPaths,
  inspectedPath,
  playingPath,
  isPlaying,
  searchQuery,
  formatFilter,
  onNavigate,
  onToggleSelect,
  onToggleSelectAll,
  onPlayPause,
  onInspect,
  onRename,
  onMove,
  onDelete,
  onTriggerUpload,
  onNewFolder,
  onResetFilters,
}) {
  const allSelected = files.length > 0 && selectedPaths.size === files.length;
  const hasAnyItems = directories.length > 0 || files.length > 0;

  if (loading) {
    return (
      <div class="table-scroll" aria-busy="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} class="skeleton-row">
            <div class="skeleton-block" style={{ width: "24px" }} />
            <div class="skeleton-block" style={{ width: "42%" }} />
            <div class="skeleton-block" style={{ width: "22%" }} />
            <div class="skeleton-block" style={{ width: "12%", marginLeft: "auto" }} />
          </div>
        ))}
      </div>
    );
  }

  if (!hasAnyItems) {
    const isFiltered = Boolean(searchQuery) || formatFilter !== "ALL";
    return (
      <div class="table-scroll">
        <div class="empty-panel">
          <h3>{isFiltered ? "No matching tracks" : "This folder is empty"}</h3>
          <p>
            {isFiltered
              ? "No audio files in this directory match the current search or format filter."
              : "Upload audio files directly into this folder or create a subfolder to organize albums."}
          </p>
          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            {isFiltered ? (
              <button type="button" class="btn btn-primary" onClick={onResetFilters}>
                Clear Filters
              </button>
            ) : (
              <>
                <button type="button" class="btn btn-primary" onClick={onTriggerUpload}>
                  <UploadIcon size={14} />
                  <span>Upload Audio Files</span>
                </button>
                <button type="button" class="btn" onClick={onNewFolder}>
                  <PlusIcon size={14} />
                  <span>New Folder</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div class="table-scroll">
      <table class="ledger-table">
        <thead>
          <tr>
            <th style={{ width: "32px", textAlign: "center" }}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onToggleSelectAll(e.currentTarget.checked)}
                aria-label="Select all tracks"
                style={{ accentColor: "var(--rubric)" }}
              />
            </th>
            <th style={{ width: "38px", textAlign: "center" }}>Play</th>
            <th class="col-art" style={{ width: "44px" }}>Art</th>
            <th class="col-tracknum" style={{ width: "36px" }}>#</th>
            <th>Title / File</th>
            <th class="col-artist" style={{ width: "120px" }}>Artist</th>
            <th class="col-album" style={{ width: "120px" }}>Album</th>
            <th class="col-specs" style={{ width: "92px" }}>Format</th>
            <th class="col-time" style={{ width: "58px", textAlign: "right" }}>Time</th>
            <th style={{ width: "108px", textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {directories.map((dir) => (
            <tr
              key={dir.path}
              style={{ cursor: "pointer" }}
              onClick={() => onNavigate(dir.path)}
            >
              <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                <FolderIcon size={15} />
              </td>
              <td style={{ textAlign: "center", color: "var(--ink-muted)" }} class="mono">
                --
              </td>
              <td class="col-art">
                <div class="cover-thumb">
                  <FolderIcon size={15} />
                </div>
              </td>
              <td class="col-tracknum mono" style={{ color: "var(--ink-muted)" }}>--</td>
              <td class="cell-ellipsis" colSpan={3}>
                <strong style={{ marginRight: "8px" }}>{dir.name}</strong>
                <span class="mono" style={{ fontSize: "11px", color: "var(--ink-muted)" }}>
                  {dir.item_count} {dir.item_count === 1 ? "item" : "items"}
                </span>
              </td>
              <td class="col-specs">
                <span class="format-tag">DIR</span>
              </td>
              <td class="col-time mono" style={{ textAlign: "right", color: "var(--ink-muted)" }}>
                --
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                <div class="row-actions">
                  <button
                    type="button"
                    class="btn-icon"
                    title="Rename folder"
                    aria-label={`Rename ${dir.name}`}
                    onClick={() => onRename(dir.path, dir.name)}
                  >
                    <RenameIcon size={14} />
                  </button>
                  <button
                    type="button"
                    class="btn-icon"
                    title="Move folder"
                    aria-label={`Move ${dir.name}`}
                    onClick={() => onMove([dir.path])}
                  >
                    <MoveIcon size={14} />
                  </button>
                  <button
                    type="button"
                    class="btn-icon danger"
                    title="Delete folder"
                    aria-label={`Delete ${dir.name}`}
                    onClick={() => onDelete([dir.path])}
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {files.map((file) => {
            const isSelected = selectedPaths.has(file.path);
            const isInspecting = inspectedPath === file.path;
            const isThisPlaying = isPlaying && playingPath === file.path;
            const extLabel = file.extension ? file.extension.replace(".", "").toUpperCase() : "FILE";
            const kbps = file.bitrate ? `${Math.round(file.bitrate / 1000)}k` : "";

            return (
              <tr
                key={file.path}
                class={`${isSelected ? "is-selected" : ""} ${isInspecting ? "is-inspecting" : ""} ${isThisPlaying ? "is-playing" : ""}`}
              >
                <td style={{ textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => onToggleSelect(file.path, e.currentTarget.checked)}
                    aria-label={`Select ${file.title || file.name}`}
                    style={{ accentColor: "var(--rubric)" }}
                  />
                </td>
                <td style={{ textAlign: "center" }}>
                  {file.is_audio ? (
                    <button
                      type="button"
                      class={`play-btn ${isThisPlaying ? "active" : ""}`}
                      onClick={() => onPlayPause(file.path)}
                      title={isThisPlaying ? "Pause" : "Play"}
                      aria-label={isThisPlaying ? `Pause ${file.title || file.name}` : `Play ${file.title || file.name}`}
                    >
                      {isThisPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                    </button>
                  ) : (
                    <span class="mono" style={{ color: "var(--ink-muted)" }}>--</span>
                  )}
                </td>
                <td class="col-art">
                  <div class="cover-thumb">
                    {file.has_cover ? (
                      <img
                        src={audioApi.artworkUrl(file.path)}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <DiscIcon size={15} />
                    )}
                  </div>
                </td>
                <td class="col-tracknum mono" style={{ color: "var(--ink-muted)" }}>
                  {file.track_number ? String(file.track_number).padStart(2, "0") : "--"}
                </td>
                <td class="cell-title">
                  <button
                    type="button"
                    class="track-title-btn"
                    onClick={() => file.is_audio && onInspect(file.path)}
                  >
                    {file.title || file.name}
                  </button>
                  <div class="track-sub" title={file.name}>{file.name}</div>
                </td>
                <td class="col-artist cell-ellipsis" title={file.artist || ""}>{file.artist || "--"}</td>
                <td class="col-album cell-ellipsis" style={{ color: "var(--ink-soft)" }} title={file.album || ""}>{file.album || "--"}</td>
                <td class="col-specs">
                  <span class="format-tag">
                    {extLabel}{kbps ? ` · ${kbps}` : ""}
                  </span>
                </td>
                <td class="col-time mono" style={{ textAlign: "right", color: "var(--ink-soft)" }}>
                  {file.duration ? formatDuration(file.duration) : "--:--"}
                </td>
                <td>
                  <div class="row-actions">
                    {file.is_audio && (
                      <button
                        type="button"
                        class="btn-icon"
                        title="Edit tags"
                        aria-label={`Edit tags for ${file.title || file.name}`}
                        onClick={() => onInspect(file.path)}
                      >
                        <EditIcon size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      class="btn-icon"
                      title="Rename file"
                      aria-label={`Rename ${file.name}`}
                      onClick={() => onRename(file.path, file.name)}
                    >
                      <RenameIcon size={14} />
                    </button>
                    <button
                      type="button"
                      class="btn-icon"
                      title="Move file"
                      aria-label={`Move ${file.name}`}
                      onClick={() => onMove([file.path])}
                    >
                      <MoveIcon size={14} />
                    </button>
                    <button
                      type="button"
                      class="btn-icon danger"
                      title="Delete file"
                      aria-label={`Delete ${file.name}`}
                      onClick={() => onDelete([file.path])}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
