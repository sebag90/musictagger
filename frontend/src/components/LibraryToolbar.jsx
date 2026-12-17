import { SearchIcon, PlusIcon, UploadIcon, MenuIcon, EditIcon } from "./Icons.jsx";

const FORMATS = ["ALL", ".FLAC", ".MP3", ".M4A", ".WAV"];

export function LibraryToolbar({
  breadcrumbs,
  searchQuery,
  formatFilter,
  searchInputRef,
  hasInspectorTrack,
  onSearchChange,
  onFormatChange,
  onNavigate,
  onNewFolder,
  onTriggerUpload,
  onOpenMobileRail,
  onOpenMobileInspector,
}) {
  return (
    <header class="toolbar">
      <div class="toolbar-left">
        <button
          type="button"
          class="btn-icon mobile-toggle mobile-toggle-rail"
          onClick={onOpenMobileRail}
          aria-label="Open folder tree"
        >
          <MenuIcon size={16} />
        </button>

        <nav class="breadcrumbs" aria-label="Folder path">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={crumb.path || "root"} style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                {idx > 0 && <span class="crumb-sep">/</span>}
                {isLast ? (
                  <span class="crumb-current">{crumb.name}</span>
                ) : (
                  <button
                    type="button"
                    class="crumb-btn"
                    onClick={() => onNavigate(crumb.path)}
                  >
                    {crumb.name}
                  </button>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div class="toolbar-right">
        <div class="search-box">
          <span class="search-icon">
            <SearchIcon size={14} />
          </span>
          <input
            ref={searchInputRef}
            type="search"
            class="search-input"
            value={searchQuery}
            onInput={(e) => onSearchChange(e.currentTarget.value)}
            placeholder="Search tracks..."
            aria-label="Filter tracks"
          />
        </div>

        <div class="filter-group" role="group" aria-label="Filter by audio format">
          {FORMATS.map((fmt) => (
            <button
              key={fmt}
              type="button"
              class={`filter-btn ${formatFilter === fmt ? "active" : ""}`}
              onClick={() => onFormatChange(fmt)}
            >
              {fmt === "ALL" ? "All" : fmt.slice(1)}
            </button>
          ))}
        </div>

        <button type="button" class="btn" onClick={onNewFolder}>
          <PlusIcon size={14} />
          <span>New Folder</span>
        </button>

        <button type="button" class="btn btn-primary" onClick={onTriggerUpload}>
          <UploadIcon size={14} />
          <span>Upload Files</span>
        </button>

        {hasInspectorTrack && (
          <button
            type="button"
            class="btn mobile-toggle mobile-toggle-inspector"
            onClick={onOpenMobileInspector}
          >
            <EditIcon size={14} />
            <span>Tags</span>
          </button>
        )}
      </div>
    </header>
  );
}
