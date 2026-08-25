import Link from "next/link"

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/rooms", label: "Rooms" },
]

export function SiteHeader({ hotelName }: { hotelName: string }) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="shrink-0 font-display text-xl tracking-tight text-foreground">
          {hotelName}
        </Link>

        <nav className="flex items-center gap-4 sm:gap-8">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/rooms"
            className="inline-flex shrink-0 items-center bg-foreground px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 sm:px-5 sm:py-2.5 sm:text-[11px]"
          >
            Book Now
          </Link>
        </nav>
      </div>
    </header>
  )
}
