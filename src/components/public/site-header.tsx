import Link from "next/link"
import { MobileMenu } from "@/components/public/mobile-menu"
import { publicFontVars } from "@/lib/fonts"
import { PUBLIC_NAV } from "@/lib/nav"

export function SiteHeader({ hotelName }: { hotelName: string }) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 sm:gap-8 sm:py-5">
        <Link
          href="/"
          className="min-w-0 truncate font-display text-lg tracking-tight text-foreground sm:text-xl"
        >
          {hotelName}
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-8">
          <nav className="hidden items-center gap-6 sm:flex md:gap-8">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/rooms"
            className="inline-flex shrink-0 items-center bg-foreground px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 sm:px-5 sm:py-2.5 sm:text-[11px]"
          >
            Book Now
          </Link>

          <MobileMenu hotelName={hotelName} fontClassName={publicFontVars} />
        </div>
      </div>
    </header>
  )
}
