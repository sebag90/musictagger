function Icon({ children, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function FolderIcon({ open = false, size = 16 }) {
  return (
    <Icon size={size}>
      {open ? (
        <path d="M3 6h6l2 2h10v3M3 6v13h16l2-8H6l-3 8" />
      ) : (
        <path d="M3 5h6l2 2h10v12H3V5z" />
      )}
    </Icon>
  );
}

export function PlusIcon({ size = 14 }) {
  return (
    <Icon size={size}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function UploadIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
    </Icon>
  );
}

export function PlayIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 5l12 7-12 7V5z" />
    </svg>
  );
}

export function PauseIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

export function SearchIcon({ size = 14 }) {
  return (
    <Icon size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </Icon>
  );
}

export function EditIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M14 4l6 6-10 10H4v-6L14 4z" />
    </Icon>
  );
}

export function RenameIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M4 20h16M7 16l9-9 2 2-9 9H7v-2z" />
    </Icon>
  );
}

export function MoveIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M3 6h6l2 2h10v11H3V6zM10 14h6m-2-2l2 2-2 2" />
    </Icon>
  );
}

export function TrashIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </Icon>
  );
}

export function UpIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Icon>
  );
}

export function SyncIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4" />
    </Icon>
  );
}

export function VolumeIcon({ muted = false, size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
    </Icon>
  );
}

export function DiscIcon({ size = 20 }) {
  return (
    <Icon size={size}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
    </Icon>
  );
}

export function CloseIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  );
}

export function LogoutIcon({ size = 15 }) {
  return (
    <Icon size={size}>
      <path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />
    </Icon>
  );
}

export function MenuIcon({ size = 16 }) {
  return (
    <Icon size={size}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </Icon>
  );
}
