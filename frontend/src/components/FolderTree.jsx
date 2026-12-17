import { FolderIcon, PlusIcon, SyncIcon, LogoutIcon, CloseIcon } from "./Icons.jsx";

function TreeNode({ node, depth, currentPath, onNavigate, onNewSubfolder }) {
  const isActive = currentPath === node.path;

  return (
    <div>
      <div
        class={`tree-row ${isActive ? "active" : ""}`}
        style={{ paddingLeft: `${Math.max(8, depth * 14 + 8)}px` }}
      >
        <button
          type="button"
          class="tree-row-main"
          onClick={() => onNavigate(node.path)}
          title={node.path || "Music Library"}
        >
          <FolderIcon open={isActive} size={15} />
          <span class="tree-label">{node.name}</span>
        </button>

        <div class="tree-row-meta">
          {node.audio_count > 0 && <span class="tree-count">{node.audio_count}</span>}
          <button
            type="button"
            class="tree-add-btn"
            title={`New subfolder in ${node.name}`}
            aria-label={`New subfolder in ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onNewSubfolder(node.path);
            }}
          >
            <PlusIcon size={13} />
          </button>
        </div>
      </div>

      {node.children && node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              currentPath={currentPath}
              onNavigate={onNavigate}
              onNewSubfolder={onNewSubfolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FolderTree({
  tree,
  currentPath,
  username,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onRefresh,
  onNewSubfolder,
  onLogout,
}) {
  return (
    <aside class={`rail ${mobileOpen ? "open" : ""}`} aria-label="Directory tree">
      <div class="rail-header">
        <div class="brand-mark">
          <span class="brand-square" />
          <span>MusicTagger</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <button
            type="button"
            class="btn-icon"
            onClick={onRefresh}
            title="Refresh directory tree"
            aria-label="Refresh directory tree"
          >
            <SyncIcon size={15} />
          </button>
          {mobileOpen && (
            <button
              type="button"
              class="btn-icon mobile-toggle-rail"
              onClick={onCloseMobile}
              aria-label="Close folders"
            >
              <CloseIcon size={15} />
            </button>
          )}
        </div>
      </div>

      <nav class="rail-tree">
        {tree ? (
          <TreeNode
            node={tree}
            depth={0}
            currentPath={currentPath}
            onNavigate={(path) => {
              onNavigate(path);
              onCloseMobile();
            }}
            onNewSubfolder={onNewSubfolder}
          />
        ) : (
          <div style={{ padding: "12px 8px", color: "var(--ink-muted)", fontSize: "12px" }}>
            Loading folders...
          </div>
        )}
      </nav>

      <div class="rail-footer">
        <div class="rail-user">
          <span class="user-badge">{(username || "U").charAt(0).toUpperCase()}</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {username}
          </span>
        </div>
        <button
          type="button"
          class="btn-icon danger"
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogoutIcon size={15} />
        </button>
      </div>
    </aside>
  );
}
