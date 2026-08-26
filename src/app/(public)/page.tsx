import Image from "next/image"
import Link from "next/link"
import { RoomTypeCard } from "@/components/public/room-type-card"
import { getPublicHotel, getPublicRoomTypes } from "@/lib/data/public"
import heroImage from "../img/lobby.jpg"

export default async function HomePage() {
  const hotel = await getPublicHotel()

  if (!hotel) {
    return (
      <section className="mx-auto max-w-xl px-6 py-20 text-center sm:py-24">
        <p className="font-display text-2xl text-foreground">Comfy</p>
        <p className="mt-3 text-sm text-muted-foreground">
          This hotel hasn&apos;t been set up yet.
        </p>
      </section>
    )
  }

  const roomTypes = await getPublicRoomTypes(hotel.id)

  const featuredRooms = roomTypes.slice(0, 3)
  const location = [hotel.city, hotel.country].filter(Boolean).join(", ")

  return (
    <div>
      {/* svh instead of vh below sm: mobile browsers count the collapsible URL
          bar in vh, which pushes the hero CTA under the fold on first paint. */}
      <section className="relative flex h-[78svh] min-h-[460px] items-end overflow-hidden bg-muted sm:h-[85vh] sm:min-h-[520px]">
        <Image
          src={heroImage}
          alt={hotel.name}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl px-6 pb-12 sm:pb-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">
            {location || "Welcome"}
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl leading-[1.08] text-white sm:mt-4 sm:text-5xl sm:leading-[1.05] lg:text-6xl">
            {hotel.name}
          </h1>
          <Link
            href="/rooms"
            className="mt-6 inline-flex items-center bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-black transition-opacity hover:opacity-90 sm:mt-8 sm:px-6 sm:py-3.5"
          >
            View Rooms &amp; Suites
          </Link>
        </div>
      </section>

      {hotel.description ? (
        <section className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24 lg:py-28">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Welcome</p>
          <p className="mt-5 font-display text-xl leading-relaxed text-foreground sm:mt-6 sm:text-2xl lg:text-3xl">
            {hotel.description}
          </p>
        </section>
      ) : null}

      {featuredRooms.length > 0 ? (
        <section className="mx-auto max-w-6xl px-6 pb-16 sm:pb-24 lg:pb-28">
          <div className="flex items-end justify-between border-b border-border pb-6 sm:pb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Accommodation
              </p>
              <h2 className="mt-2 font-display text-2xl text-foreground sm:mt-3 sm:text-3xl lg:text-4xl">
                Rooms &amp; Suites
              </h2>
            </div>
            <Link
              href="/rooms"
              className="hidden shrink-0 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground sm:inline-flex sm:items-center sm:gap-1.5"
            >
              <span className="border-b border-foreground/25 pb-1">View all</span>
            </Link>
          </div>

          <ul className="mt-9 grid gap-x-8 gap-y-10 sm:mt-12 sm:grid-cols-2 sm:gap-y-14 lg:mt-14 lg:grid-cols-3">
            {featuredRooms.map((rt, index) => (
              <li key={rt.id}>
                <RoomTypeCard roomType={rt} currency={hotel.currency} priority={index === 0} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hotel.address || location ? (
        <section className="border-t border-border bg-muted/40">
          <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24 lg:py-28">
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Location
            </p>
            <p className="mt-5 font-display text-xl text-foreground sm:mt-6 sm:text-2xl lg:text-3xl">
              {hotel.address ? `${hotel.address}, ` : ""}
              {location}
            </p>
            {hotel.phone || hotel.email ? (
              <p className="mt-4 text-sm text-muted-foreground">
                {[hotel.phone, hotel.email].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="border-t border-border bg-foreground">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24 lg:py-28">
          <h2 className="font-display text-2xl text-background sm:text-3xl lg:text-4xl">
            Ready for your stay?
          </h2>
          <Link
            href="/rooms"
            className="mt-6 inline-flex items-center bg-background px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground transition-opacity hover:opacity-90 sm:mt-8 sm:px-6 sm:py-3.5"
          >
            Book Now
          </Link>
        </div>
      </section>
    </div>
  )
}