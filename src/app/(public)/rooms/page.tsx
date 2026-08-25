import type { Metadata } from "next"
import { RoomTypeCard } from "@/components/public/room-type-card"
import { getPublicHotel, getPublicRoomTypes } from "@/lib/data/public"
import { formatCurrency, padCount } from "@/lib/format"

export const metadata: Metadata = {
  title: "Rooms & Suites · Comfy",
  description: "Browse the rooms and suites available to book at Comfy.",
}

export default async function RoomsPage() {
  const hotel = await getPublicHotel()

  if (!hotel) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-24">
        <RoomsEmptyState />
      </section>
    )
  }

  const roomTypes = await getPublicRoomTypes(hotel.id)

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <header className="flex flex-col gap-10 border-b border-border pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Accommodation
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.08] text-foreground sm:text-5xl">
            Rooms &amp; Suites
          </h1>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            Each room at {hotel.name} is set for rest — considered light, quiet materials, and
            space to actually unpack.
          </p>
        </div>

        {roomTypes.length > 0 ? (
          <dl className="flex shrink-0 gap-12 md:pb-1">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {roomTypes.length === 1 ? "Room type" : "Room types"}
              </dt>
              <dd className="mt-2 font-display text-2xl text-foreground">
                {padCount(roomTypes.length)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Nightly from
              </dt>
              <dd className="mt-2 font-display text-2xl text-foreground">
                {formatCurrency(roomTypes[0].base_price, hotel.currency)}
              </dd>
            </div>
          </dl>
        ) : null}
      </header>

      {roomTypes.length === 0 ? (
        <div className="py-20">
          <RoomsEmptyState />
        </div>
      ) : (
        <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {roomTypes.map((roomType, index) => (
            <li key={roomType.id}>
              <RoomTypeCard
                roomType={roomType}
                currency={hotel.currency}
                priority={index < 3}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RoomsEmptyState() {
  return (
    <div className="mx-auto max-w-sm border border-border px-8 py-14 text-center">
      <p className="font-display text-2xl text-foreground">Nothing published yet</p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Rooms will appear here as soon as they are ready to book.
      </p>
    </div>
  )
}
