import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { getPublicHotel } from "@/lib/data/public"
import aboutImage from "../../img/lobby.jpg"

export const metadata: Metadata = {
  title: "About · Comfy",
  description: "Where we are, what to expect, and how to reach us.",
}

export default async function AboutPage() {
  const hotel = await getPublicHotel()

  if (!hotel) {
    return (
      <section className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="font-display text-2xl text-foreground">Comfy</p>
        <p className="mt-3 text-sm text-muted-foreground">
          This hotel hasn&apos;t been set up yet.
        </p>
      </section>
    )
  }

  const location = [hotel.city, hotel.country].filter(Boolean).join(", ")

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <header className="max-w-2xl border-b border-border pb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">About</p>
        <h1 className="mt-4 font-display text-4xl leading-[1.08] text-foreground sm:text-5xl">
          {hotel.name}
        </h1>
        {location ? (
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {location}
          </p>
        ) : null}
      </header>

      <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="relative aspect-4/5 overflow-hidden bg-muted ring-1 ring-border ring-inset">
          <Image
            src={aboutImage}
            alt={hotel.name}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          {hotel.description ? (
            <p className="font-display text-2xl leading-relaxed text-foreground sm:text-3xl">
              {hotel.description}
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">
              A description for {hotel.name} hasn&apos;t been added yet.
            </p>
          )}

          <dl className="mt-12 space-y-8 border-t border-border pt-10">
            {hotel.address || location ? (
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Address
                </dt>
                <dd className="mt-3 leading-relaxed text-foreground">
                  {hotel.address ? `${hotel.address}, ` : ""}
                  {location}
                </dd>
              </div>
            ) : null}

            {hotel.phone || hotel.email ? (
              <div>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Contact
                </dt>
                <dd className="mt-3 space-y-2 text-foreground">
                  {hotel.phone ? (
                    <p>
                      <a
                        href={`tel:${hotel.phone.replace(/\s+/g, "")}`}
                        className="transition-colors hover:text-muted-foreground"
                      >
                        {hotel.phone}
                      </a>
                    </p>
                  ) : null}
                  {hotel.email ? (
                    <p>
                      <a
                        href={`mailto:${hotel.email}`}
                        className="transition-colors hover:text-muted-foreground"
                      >
                        {hotel.email}
                      </a>
                    </p>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>

          <Link
            href="/rooms"
            className="mt-12 inline-flex items-center bg-foreground px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
          >
            View Rooms &amp; Suites
          </Link>
        </div>
      </div>
    </section>
  )
}
