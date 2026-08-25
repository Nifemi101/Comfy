import Link from "next/link"
import { getPublicHotel, getPublicRoomType } from "@/lib/data/public"
import { BookingForm } from "@/components/public/booking-form"

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>
}) {
  const { room: roomTypeId } = await searchParams
  const hotel = await getPublicHotel()
  const room = hotel && roomTypeId ? await getPublicRoomType(hotel.id, roomTypeId) : null

  if (!hotel || !room) {
    return (
      <section className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="font-display text-2xl text-foreground">Choose a room to book</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Pick a room type first, then come back here to complete your booking.
        </p>
        <Link
          href="/rooms"
          className="mt-8 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground"
        >
          <span className="border-b border-foreground/25 pb-1">Browse rooms</span>
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{hotel.name}</p>
      <h1 className="mt-4 font-display text-4xl leading-[1.08] text-foreground sm:text-5xl">
        Complete your booking
      </h1>
      <BookingForm room={room} currency={hotel.currency} />
    </section>
  )
}