import { useEffect, useState } from "preact/hooks";
import { CloseIcon } from "./Icons.jsx";

function ModalShell({ title, wide = false, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class={`modal-panel ${wide ? "wide" : ""}`}>
        <div class="modal-head">
          <h3 id="modal-heading">{title}</h3>
          <button type="button" class="btn-icon" onClick={onClose} aria-label="Close dialog">
            <CloseIcon size={15} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function NewFolderDialog({ parentPath, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setBusy(true);
    try {
      await onSubmit(parentPath, clean);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalShell title="New Folder" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ fontSize: "12px", color: "var(--ink-soft)" }}>
          Inside: <span class="mono">{parentPath || "Music Library (Root)"}</span>
        </div>
        <div class="field">
          <label for="new-folder-input">Folder Name</label>
          <input
            id="new-folder-input"
            type="text"
            required
            autoFocus
            value={name}
            onInput={(e) => setName(e.currentTarget.value)}
            placeholder="e.g. Miles Davis - Kind of Blue"
          />
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" onClick={onClose}>Cancel</button>
          <button type="submit" class="btn btn-primary" disabled={busy}>
            {busy ? "Creating..." : "Create Folder"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function RenameDialog({ path, currentName, onClose, onSubmit }) {
  const [name, setName] = useState(currentName);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setBusy(true);
    try {
      await onSubmit(path, clean);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalShell title="Rename Item" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div class="field">
          <label for="rename-input">New Name</label>
          <input
            id="rename-input"
            type="text"
            required
            autoFocus
            value={name}
            onInput={(e) => setName(e.currentTarget.value)}
          />
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" onClick={onClose}>Cancel</button>
          <button type="submit" class="btn btn-primary" disabled={busy}>
            {busy ? "Renaming..." : "Rename"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function MoveDialog({ paths, folderOptions, currentPath, onClose, onSubmit }) {
  const [target, setTarget] = useState(currentPath || "");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit(paths, target);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalShell title={`Move ${paths.length} item${paths.length === 1 ? "" : "s"}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div class="field">
          <label for="move-target-select">Destination Folder</label>
          <select
            id="move-target-select"
            value={target}
            onChange={(e) => setTarget(e.currentTarget.value)}
          >
            {folderOptions.map((opt) => (
              <option key={opt.path || "root"} value={opt.path}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" onClick={onClose}>Cancel</button>
          <button type="submit" class="btn btn-primary" disabled={busy}>
            {busy ? "Moving..." : "Move"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function DeleteDialog({ paths, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setBusy(true);
    try {
      await onConfirm(paths);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalShell title="Confirm Deletion" onClose={onClose}>
      <p style={{ margin: 0, fontSize: "13px", color: "var(--ink-soft)" }}>
        Permanently delete <strong>{paths.length}</strong> selected item{paths.length === 1 ? "" : "s"}?
        This cannot be undone.
      </p>
      <div class="modal-foot">
        <button type="button" class="btn" onClick={onClose}>Cancel</button>
        <button type="button" class="btn btn-primary" disabled={busy} onClick={handleDelete}>
          {busy ? "Deleting..." : "Delete Permanently"}
        </button>
      </div>
    </ModalShell>
  );
}

export function BatchTagDialog({ paths, onClose, onSubmit }) {
  const [fields, setFields] = useState({
    artist: "",
    album_artist: "",
    album: "",
    year: "",
    genre: "",
    composer: "",
  });
  const [busy, setBusy] = useState(false);

  function update(k, v) {
    setFields((prev) => ({ ...prev, [k]: v }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({
        paths,
        artist: fields.artist.trim() || null,
        album_artist: fields.album_artist.trim() || null,
        album: fields.album.trim() || null,
        year: fields.year.trim() || null,
        genre: fields.genre.trim() || null,
        composer: fields.composer.trim() || null,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ModalShell title={`Batch Tag (${paths.length} tracks)`} wide onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <p style={{ margin: 0, fontSize: "12px", color: "var(--ink-muted)" }}>
          Leave any field blank to keep each track's existing tag value.
        </p>
        <div class="meta-grid">
          <div class="field">
            <label for="batch-artist">Artist</label>
            <input id="batch-artist" value={fields.artist} onInput={(e) => update("artist", e.currentTarget.value)} />
          </div>
          <div class="field">
            <label for="batch-album-artist">Album Artist</label>
            <input id="batch-album-artist" value={fields.album_artist} onInput={(e) => update("album_artist", e.currentTarget.value)} />
          </div>
          <div class="field">
            <label for="batch-album">Album</label>
            <input id="batch-album" value={fields.album} onInput={(e) => update("album", e.currentTarget.value)} />
          </div>
          <div class="field">
            <label for="batch-year">Year</label>
            <input id="batch-year" class="mono" value={fields.year} onInput={(e) => update("year", e.currentTarget.value)} />
          </div>
          <div class="field">
            <label for="batch-genre">Genre</label>
            <input id="batch-genre" value={fields.genre} onInput={(e) => update("genre", e.currentTarget.value)} />
          </div>
          <div class="field">
            <label for="batch-composer">Composer</label>
            <input id="batch-composer" value={fields.composer} onInput={(e) => update("composer", e.currentTarget.value)} />
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" onClick={onClose}>Cancel</button>
          <button type="submit" class="btn btn-primary" disabled={busy}>
            {busy ? "Applying..." : "Apply to Selected"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
