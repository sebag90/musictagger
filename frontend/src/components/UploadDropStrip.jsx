import { useState } from "preact/hooks";
import { UploadIcon, CloseIcon } from "./Icons.jsx";
import { formatSize } from "../api/client.js";

export function UploadDropStrip({
  currentFolderName,
  uploadJobs,
  onFilesSelected,
  onTriggerPicker,
  onClearCompleted,
}) {
  const [dragOver, setDragOver] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    if (e.dataTransfer?.files?.length) {
      onFilesSelected(e.dataTransfer.files);
    }
  }

  return (
    <div
      class={`upload-strip ${dragOver ? "drag-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div class="upload-strip-row">
        <button
          type="button"
          class="upload-trigger-area"
          onClick={onTriggerPicker}
        >
          <UploadIcon size={15} />
          <span>
            Drop audio files here or <strong>click to upload</strong> immediately into{" "}
            <strong>{currentFolderName}</strong>
          </span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span class="mono" style={{ fontSize: "11px", color: "var(--ink-muted)" }}>
            FLAC · MP3 · M4A · WAV · OGG
          </span>
          {uploadJobs.some((j) => j.status === "done" || j.status === "error") && (
            <button
              type="button"
              class="btn-icon"
              onClick={onClearCompleted}
              title="Dismiss completed uploads"
              aria-label="Dismiss completed uploads"
            >
              <CloseIcon size={13} />
            </button>
          )}
        </div>
      </div>

      {uploadJobs.length > 0 && (
        <div class="upload-jobs" aria-live="polite">
          {uploadJobs.map((job) => (
            <div key={job.id} class="upload-job">
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {job.name} <span class="mono" style={{ color: "var(--ink-muted)" }}>({formatSize(job.size)})</span>
              </span>
              <span class={`upload-status ${job.status}`}>
                {job.status === "uploading" && "Uploading..."}
                {job.status === "done" && "Uploaded"}
                {job.status === "error" && (job.error || "Failed")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
