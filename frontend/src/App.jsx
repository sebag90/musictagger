import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { audioApi, authApi, fsApi } from "./api/client.js";
import { AuthGate } from "./components/AuthGate.jsx";
import { FolderTree } from "./components/FolderTree.jsx";
import { LibraryToolbar } from "./components/LibraryToolbar.jsx";
import { UploadDropStrip } from "./components/UploadDropStrip.jsx";
import { TrackTable } from "./components/TrackTable.jsx";
import { TagInspector } from "./components/TagInspector.jsx";
import {
  BatchTagDialog,
  DeleteDialog,
  MoveDialog,
  NewFolderDialog,
  RenameDialog,
} from "./components/DialogModal.jsx";
import { UpIcon } from "./components/Icons.jsx";

function collectFolderOptions(node, list = [{ label: "Music Library (Root)", path: "" }]) {
  if (!node) return list;
  if (node.path) {
    list.push({ label: node.path, path: node.path });
  }
  if (node.children) {
    for (const child of node.children) {
      collectFolderOptions(child, list);
    }
  }
  return list;
}

export function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [tree, setTree] = useState(null);
  const [currentPath, setCurrentPath] = useState("");
  const [listing, setListing] = useState(null);
  const [loadingDir, setLoadingDir] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [selectedPaths, setSelectedPaths] = useState(() => new Set());

  // Inspector state
  const [inspectedPath, setInspectedPath] = useState(null);
  const [inspectedTrack, setInspectedTrack] = useState(null);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [savingTrack, setSavingTrack] = useState(false);
  const [artworkBust, setArtworkBust] = useState(0);
  const [waveformPeaks, setWaveformPeaks] = useState([]);

  // Audio playback state (single shared <audio>)
  const audioRef = useRef(null);
  const [playingPath, setPlayingPath] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);

  // Immediate upload jobs
  const [uploadJobs, setUploadJobs] = useState([]);
  const uploadInputRef = useRef(null);
  const searchInputRef = useRef(null);

  // Mobile drawers & modals
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = "info") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshTree = useCallback(async () => {
    try {
      const data = await fsApi.tree();
      setTree(data);
    } catch (err) {
      notify(err.message, "error");
    }
  }, [notify]);

  const loadDirectory = useCallback(
    async (relPath = "") => {
      setLoadingDir(true);
      try {
        const data = await fsApi.ls(relPath);
        setCurrentPath(data.current_path);
        setListing(data);
        setSelectedPaths(new Set());
      } catch (err) {
        notify(err.message, "error");
      } finally {
        setLoadingDir(false);
      }
    },
    [notify]
  );

  // Initial auth check
  useEffect(() => {
    authApi
      .me()
      .then((res) => {
        setUser(res.username);
        setAuthChecked(true);
      })
      .catch(() => {
        setUser(null);
        setAuthChecked(true);
      });
  }, []);

  // Load library after login
  useEffect(() => {
    if (user) {
      refreshTree();
      loadDirectory("");
    }
  }, [user, refreshTree, loadDirectory]);

  // Cmd/Ctrl+K search shortcut
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleLogin(username, password) {
    const res = await authApi.login(username, password);
    setUser(res.username);
    notify(`Signed in as ${res.username}`, "success");
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setPlayingPath(null);
    setUser(null);
    setTree(null);
    setListing(null);
    setInspectedPath(null);
    setInspectedTrack(null);
  }

  // Inspect track metadata + waveform
  const inspectTrack = useCallback(
    async (filePath) => {
      setInspectedPath(filePath);
      setMobileInspectorOpen(true);
      setLoadingTrack(true);
      try {
        const [meta, wave] = await Promise.all([
          audioApi.metadata(filePath),
          audioApi.waveform(filePath).catch(() => ({ peaks: [] })),
        ]);
        setInspectedTrack(meta);
        setWaveformPeaks(wave.peaks || []);
      } catch (err) {
        notify(err.message, "error");
      } finally {
        setLoadingTrack(false);
      }
    },
    [notify]
  );

  // Audio playback controls
  function togglePlayTrack(filePath) {
    const audio = audioRef.current;
    if (!audio || !filePath) return;

    if (playingPath === filePath && !audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (playingPath !== filePath) {
      setPlayingPath(filePath);
      setCurrentTime(0);
      audio.src = audioApi.streamUrl(filePath);
      audio.load();
    }
    audio.volume = volume;
    audio.muted = muted;
    audio.play().then(() => setIsPlaying(true)).catch((err) => notify(err.message, "error"));
  }

  function handleSeekRatio(ratio) {
    const audio = audioRef.current;
    if (!audio || !inspectedPath) return;
    if (playingPath !== inspectedPath) {
      togglePlayTrack(inspectedPath);
      return;
    }
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = ratio * audio.duration;
      setCurrentTime(audio.currentTime);
    }
  }

  // Immediate file upload into active folder
  async function handleImmediateUpload(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const targetDir = currentPath;
    const jobs = files.map((file) => ({
      id: `${Date.now()}_${file.name}_${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      size: file.size,
      status: "uploading",
      error: null,
    }));

    setUploadJobs((prev) => [...jobs, ...prev]);

    try {
      await fsApi.upload(targetDir, files);
      const jobIds = new Set(jobs.map((j) => j.id));
      setUploadJobs((prev) =>
        prev.map((j) => (jobIds.has(j.id) ? { ...j, status: "done" } : j))
      );
      notify(`Uploaded ${files.length} file${files.length === 1 ? "" : "s"}`, "success");
      await Promise.all([refreshTree(), loadDirectory(targetDir)]);
    } catch (err) {
      const jobIds = new Set(jobs.map((j) => j.id));
      setUploadJobs((prev) =>
        prev.map((j) => (jobIds.has(j.id) ? { ...j, status: "error", error: err.message } : j))
      );
      notify(`Upload failed: ${err.message}`, "error");
    } finally {
      if (uploadInputRef.current) uploadInputRef.current.value = "";
    }
  }

  // Filtered tracks
  const filteredFiles = useMemo(() => {
    const files = listing?.files || [];
    return files.filter((f) => {
      if (formatFilter !== "ALL" && f.extension?.toLowerCase() !== formatFilter.toLowerCase()) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          f.name.toLowerCase().includes(q) ||
          (f.title && f.title.toLowerCase().includes(q)) ||
          (f.artist && f.artist.toLowerCase().includes(q)) ||
          (f.album && f.album.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [listing, formatFilter, searchQuery]);

  const dirAudioTracks = useMemo(
    () => (listing?.files || []).filter((f) => f.is_audio),
    [listing]
  );

  const folderOptions = useMemo(() => collectFolderOptions(tree), [tree]);

  // Save metadata tags
  async function handleSaveTags(path, values) {
    setSavingTrack(true);
    try {
      const updated = await audioApi.saveMetadata({ path, ...values });
      setInspectedTrack(updated);
      notify("Metadata saved", "success");
      setListing((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          files: prev.files.map((f) =>
            f.path === path
              ? {
                  ...f,
                  title: updated.title,
                  artist: updated.artist,
                  album: updated.album,
                  track_number: updated.track_number,
                }
              : f
          ),
        };
      });
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSavingTrack(false);
    }
  }

  async function handleUploadArtwork(file) {
    if (!inspectedTrack) return;
    try {
      await audioApi.setArtwork(inspectedTrack.path, file);
      setArtworkBust(Date.now());
      notify("Cover artwork updated", "success");
      await Promise.all([inspectTrack(inspectedTrack.path), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleRemoveArtwork() {
    if (!inspectedTrack) return;
    try {
      await audioApi.removeArtwork(inspectedTrack.path);
      setArtworkBust(Date.now());
      notify("Cover artwork removed", "info");
      await Promise.all([inspectTrack(inspectedTrack.path), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  // Filesystem modal handlers
  async function handleCreateFolder(parentPath, name) {
    try {
      await fsApi.mkdir(parentPath, name);
      setModal(null);
      notify(`Created "${name}"`, "success");
      await Promise.all([refreshTree(), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleRename(path, newName) {
    try {
      const res = await fsApi.rename(path, newName);
      setModal(null);
      notify("Renamed", "success");
      if (inspectedPath === path && res.new_path) {
        setInspectedPath(res.new_path);
      }
      await Promise.all([refreshTree(), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleMove(paths, targetDir) {
    try {
      const res = await fsApi.move(paths, targetDir);
      setModal(null);
      notify(`Moved ${res.moved?.length || 0} item(s)`, "success");
      if (paths.includes(inspectedPath)) {
        setInspectedPath(null);
        setInspectedTrack(null);
      }
      await Promise.all([refreshTree(), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleDelete(paths) {
    try {
      await fsApi.remove(paths);
      setModal(null);
      notify(`Deleted ${paths.length} item(s)`, "info");
      if (paths.includes(inspectedPath)) {
        setInspectedPath(null);
        setInspectedTrack(null);
      }
      await Promise.all([refreshTree(), loadDirectory(currentPath)]);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleBatchTag(payload) {
    try {
      const res = await audioApi.batchMetadata(payload);
      setModal(null);
      notify(`Updated ${res.updated?.length || 0} track(s)`, "success");
      await loadDirectory(currentPath);
      if (inspectedPath && payload.paths.includes(inspectedPath)) {
        inspectTrack(inspectedPath);
      }
    } catch (err) {
      notify(err.message, "error");
    }
  }

  const breadcrumbs = listing?.breadcrumbs || [{ name: "Music Library", path: "" }];
  const currentFolderName = breadcrumbs[breadcrumbs.length - 1]?.name || "Music Library";
  const selectedArray = Array.from(selectedPaths);

  if (!authChecked) {
    return null;
  }

  if (!user) {
    return <AuthGate onLogin={handleLogin} />;
  }

  return (
    <div class="shell">
      {/* Shared hidden file picker for immediate uploads */}
      <input
        ref={uploadInputRef}
        type="file"
        multiple
        accept=".mp3,.flac,.wav,.wave,.m4a,.mp4,.aac,.ogg,.opus,.aif,.aiff"
        style={{ display: "none" }}
        onChange={(e) => handleImmediateUpload(e.currentTarget.files)}
      />

      {/* Shared HTML5 audio element */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <FolderTree
        tree={tree}
        currentPath={currentPath}
        username={user}
        mobileOpen={mobileRailOpen}
        onCloseMobile={() => setMobileRailOpen(false)}
        onNavigate={loadDirectory}
        onRefresh={refreshTree}
        onNewSubfolder={(parentPath) => setModal({ type: "mkdir", parentPath })}
        onLogout={handleLogout}
      />

      <main class="workspace">
        <LibraryToolbar
          breadcrumbs={breadcrumbs}
          searchQuery={searchQuery}
          formatFilter={formatFilter}
          searchInputRef={searchInputRef}
          hasInspectorTrack={Boolean(inspectedTrack)}
          onSearchChange={setSearchQuery}
          onFormatChange={setFormatFilter}
          onNavigate={loadDirectory}
          onNewFolder={() => setModal({ type: "mkdir", parentPath: currentPath })}
          onTriggerUpload={() => uploadInputRef.current?.click()}
          onOpenMobileRail={() => setMobileRailOpen(true)}
          onOpenMobileInspector={() => setMobileInspectorOpen(true)}
        />

        <div class="subbar">
          <div class="folder-heading-row">
            <h1 class="folder-title">{currentFolderName}</h1>
            <span class="folder-stats">
              {listing
                ? `${listing.total_directories} folders · ${listing.total_files} files`
                : ""}
            </span>
          </div>

          <div class="batch-bar">
            {selectedArray.length > 0 ? (
              <>
                <button
                  type="button"
                  class="btn btn-primary"
                  onClick={() => setModal({ type: "batch", paths: selectedArray })}
                >
                  Batch Tag ({selectedArray.length})
                </button>
                <button
                  type="button"
                  class="btn"
                  onClick={() => setModal({ type: "move", paths: selectedArray })}
                >
                  Move
                </button>
                <button
                  type="button"
                  class="btn btn-danger"
                  onClick={() => setModal({ type: "delete", paths: selectedArray })}
                >
                  Delete
                </button>
                <button
                  type="button"
                  class="btn"
                  onClick={() => setSelectedPaths(new Set())}
                >
                  Clear
                </button>
              </>
            ) : (
              listing?.parent_path !== null &&
              listing?.parent_path !== undefined && (
                <button
                  type="button"
                  class="btn"
                  onClick={() => loadDirectory(listing.parent_path)}
                >
                  <UpIcon size={14} />
                  <span>Parent Folder</span>
                </button>
              )
            )}
          </div>
        </div>

        <UploadDropStrip
          currentFolderName={currentFolderName}
          uploadJobs={uploadJobs}
          onFilesSelected={handleImmediateUpload}
          onTriggerPicker={() => uploadInputRef.current?.click()}
          onClearCompleted={() =>
            setUploadJobs((prev) => prev.filter((j) => j.status === "uploading"))
          }
        />

        <TrackTable
          loading={loadingDir}
          directories={listing?.directories || []}
          files={filteredFiles}
          selectedPaths={selectedPaths}
          inspectedPath={inspectedPath}
          playingPath={playingPath}
          isPlaying={isPlaying}
          searchQuery={searchQuery}
          formatFilter={formatFilter}
          onNavigate={loadDirectory}
          onToggleSelect={(path, checked) => {
            setSelectedPaths((prev) => {
              const next = new Set(prev);
              if (checked) next.add(path);
              else next.delete(path);
              return next;
            });
          }}
          onToggleSelectAll={(checked) => {
            if (checked) {
              setSelectedPaths(new Set(filteredFiles.map((f) => f.path)));
            } else {
              setSelectedPaths(new Set());
            }
          }}
          onPlayPause={togglePlayTrack}
          onInspect={inspectTrack}
          onRename={(path, currentName) => setModal({ type: "rename", path, currentName })}
          onMove={(paths) => setModal({ type: "move", paths })}
          onDelete={(paths) => setModal({ type: "delete", paths })}
          onTriggerUpload={() => uploadInputRef.current?.click()}
          onNewFolder={() => setModal({ type: "mkdir", parentPath: currentPath })}
          onResetFilters={() => {
            setSearchQuery("");
            setFormatFilter("ALL");
          }}
        />
      </main>

      <TagInspector
        track={inspectedTrack}
        dirTracks={dirAudioTracks}
        loading={loadingTrack}
        saving={savingTrack}
        artworkBust={artworkBust}
        peaks={waveformPeaks}
        isPlayingThis={Boolean(inspectedTrack && isPlaying && playingPath === inspectedTrack.path)}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        muted={muted}
        mobileOpen={mobileInspectorOpen}
        onCloseMobile={() => setMobileInspectorOpen(false)}
        onSelectTrack={inspectTrack}
        onSave={handleSaveTags}
        onUploadArtwork={handleUploadArtwork}
        onRemoveArtwork={handleRemoveArtwork}
        onTogglePlay={() => inspectedTrack && togglePlayTrack(inspectedTrack.path)}
        onSeekRatio={handleSeekRatio}
        onVolumeChange={(val) => {
          setVolume(val);
          setMuted(val === 0);
          if (audioRef.current) {
            audioRef.current.volume = val;
            audioRef.current.muted = val === 0;
          }
        }}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          if (audioRef.current) audioRef.current.muted = next;
        }}
      />

      {modal?.type === "mkdir" && (
        <NewFolderDialog
          parentPath={modal.parentPath}
          onClose={() => setModal(null)}
          onSubmit={handleCreateFolder}
        />
      )}

      {modal?.type === "rename" && (
        <RenameDialog
          path={modal.path}
          currentName={modal.currentName}
          onClose={() => setModal(null)}
          onSubmit={handleRename}
        />
      )}

      {modal?.type === "move" && (
        <MoveDialog
          paths={modal.paths}
          folderOptions={folderOptions}
          currentPath={currentPath}
          onClose={() => setModal(null)}
          onSubmit={handleMove}
        />
      )}

      {modal?.type === "delete" && (
        <DeleteDialog
          paths={modal.paths}
          onClose={() => setModal(null)}
          onConfirm={handleDelete}
        />
      )}

      {modal?.type === "batch" && (
        <BatchTagDialog
          paths={modal.paths}
          onClose={() => setModal(null)}
          onSubmit={handleBatchTag}
        />
      )}

      <div class="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} class={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
