import { RoomTypeCard } from "@/components/public/room-type-card"
import { getPublicHotel, getPublicRoomTypes } from "@/lib/data/public"

export default async function RoomsPage() {
  const hotel = await getPublicHotel()

  if (!hotel) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-24 text-center text-muted-foreground">
        Rooms will be published here soon.
      </section>
    )
  }

  const roomTypes = await getPublicRoomTypes(hotel.id)

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <div className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Accommodation</p>
        <h1 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">Rooms &amp; Suites</h1>
        <p className="mt-4 text-muted-foreground">
          Each room at {hotel.name} is set for rest — considered light, quiet materials, and
          space to actually unpack.
        </p>
      </div>

      {roomTypes.length === 0 ? (
        <p className="mt-16 text-sm text-muted-foreground">Rooms will be published here soon.</p>
      ) : (
        <div className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {roomTypes.map((rt) => (
            <RoomTypeCard key={rt.id} roomType={rt} currency={hotel.currency} />
          ))}
        </div>
      )}
    </section>
  )
}