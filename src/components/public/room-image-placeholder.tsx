export function RoomImagePlaceholder({ label = "Photo coming soon" }: { label?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
      <svg
        aria-hidden
        viewBox="0 0 48 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        className="h-9 w-9"
      >
        <rect x="1" y="1" width="46" height="38" />
        <path d="M1 29l13-11 9 8 7-6 17 13" />
        <circle cx="34" cy="12" r="4" />
      </svg>
      <span className="text-[11px] uppercase tracking-[0.16em]">{label}</span>
    </div>
  )
}
