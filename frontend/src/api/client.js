/**
 * MusicTagger API Client
 * Thin wrapper around FastAPI endpoints under /api/*
 */

async function request(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) {
        message = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore non-JSON body
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    return res.json();
  }
  return res;
}

export const authApi = {
  me: () => request("/api/auth/me"),
  login: (username, password) =>
    request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
};

export const fsApi = {
  tree: () => request("/api/fs/tree"),
  ls: (path = "") => request(`/api/fs/ls?path=${encodeURIComponent(path)}`),
  mkdir: (parent_path, name) =>
    request("/api/fs/mkdir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parent_path, name }),
    }),
  rename: (path, new_name) =>
    request("/api/fs/rename", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, new_name }),
    }),
  move: (paths, target_dir) =>
    request("/api/fs/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths, target_dir }),
    }),
  remove: (paths) =>
    request("/api/fs/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths }),
    }),
  upload: (targetDir, files) => {
    const formData = new FormData();
    formData.append("target_dir", targetDir);
    for (const file of files) {
      formData.append("files", file);
    }
    return request("/api/fs/upload", {
      method: "POST",
      body: formData,
    });
  },
};

export const audioApi = {
  metadata: (path) => request(`/api/audio/metadata?path=${encodeURIComponent(path)}`),
  saveMetadata: (payload) =>
    request("/api/audio/metadata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  batchMetadata: (payload) =>
    request("/api/audio/batch-metadata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  waveform: (path) => request(`/api/audio/waveform?path=${encodeURIComponent(path)}`),
  setArtwork: (path, file) => {
    const formData = new FormData();
    formData.append("path", path);
    formData.append("file", file);
    return request("/api/audio/artwork", {
      method: "POST",
      body: formData,
    });
  },
  removeArtwork: (path) =>
    request(`/api/audio/artwork?path=${encodeURIComponent(path)}`, {
      method: "DELETE",
    }),
  artworkUrl: (path, cacheBust) =>
    `/api/audio/artwork?path=${encodeURIComponent(path)}${cacheBust ? `&t=${cacheBust}` : ""}`,
  streamUrl: (path) => `/api/audio/stream?path=${encodeURIComponent(path)}`,
};

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
