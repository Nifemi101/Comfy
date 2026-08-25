import Link from "next/link"
import type { PublicHotel } from "@/lib/data/public"
import { PUBLIC_NAV } from "@/components/public/site-header"

export function SiteFooter({ hotel }: { hotel: PublicHotel | null }) {
  const name = hotel?.name ?? "Comfy"
  const location = [hotel?.city, hotel?.country].filter(Boolean).join(", ")
  const hasContact = Boolean(hotel?.address || hotel?.phone || hotel?.email)

  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" className="font-display text-2xl tracking-tight text-foreground">
              {name}
            </Link>
            {location ? (
              <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {location}
              </p>
            ) : null}
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Explore
            </p>
            <ul className="mt-5 space-y-3">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {hasContact ? (
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Contact
              </p>
              <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                {hotel?.address ? <li className="leading-relaxed">{hotel.address}</li> : null}
                {hotel?.phone ? (
                  <li>
                    <a
                      href={`tel:${hotel.phone.replace(/\s+/g, "")}`}
                      className="transition-colors hover:text-foreground"
                    >
                      {hotel.phone}
                    </a>
                  </li>
                ) : null}
                {hotel?.email ? (
                  <li>
                    <a
                      href={`mailto:${hotel.email}`}
                      className="transition-colors hover:text-foreground"
                    >
                      {hotel.email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {name}
          </p>
          <p className="text-xs text-muted-foreground">All rights reserved</p>
        </div>
      </div>
    </footer>
  )
}
