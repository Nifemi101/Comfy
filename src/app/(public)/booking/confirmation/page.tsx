import Link from "next/link"
import { notFound } from "next/navigation"
import { getPublicHotel } from "@/lib/data/public"
import { getBookingConfirmation } from "@/lib/data/public-booking"
import { bookingReference, formatCurrency, formatDateLong, nightsBetween } from "@/lib/format"

export default async function BookingConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const { id } = await searchParams
  if (!id) notFound()

  const [booking, hotel] = await Promise.all([getBookingConfirmation(id), getPublicHotel()])
  if (!booking) notFound()

  const currency = hotel?.currency ?? "NGN"
  const nights = nightsBetween(booking.check_in, booking.check_out)

  return (
    <section className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
      <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        Booking request received
      </p>
      <h1 className="mt-4 font-display text-4xl leading-[1.08] text-foreground sm:text-5xl">
        Thank you, {booking.guest_name?.split(" ")[0] ?? "guest"}.
      </h1>
      <p className="mt-5 leading-relaxed text-muted-foreground">
        Your request for {booking.room_type_name ?? "your room"} at{" "}
        {booking.hotel_name ?? "the hotel"} has been received and is{" "}
        <strong className="text-foreground">pending confirmation</strong>. We&apos;ll be in touch
        at {booking.guest_email} shortly.
      </p>

      <dl className="mt-12 border-t border-border">
        <ConfirmRow label="Reference" value={bookingReference(booking.id)} />
        <ConfirmRow
          label="Dates"
          value={`${formatDateLong(booking.check_in)} – ${formatDateLong(booking.check_out)}`}
        />
        <ConfirmRow label="Nights" value={`${nights}`} />
        <ConfirmRow label="Guests" value={`${booking.guests_count}`} />
        <ConfirmRow label="Total" value={formatCurrency(booking.total_amount, currency)} />
      </dl>

      <Link
        href="/rooms"
        className="mt-12 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground"
      >
        <span className="border-b border-foreground/25 pb-1">Browse more rooms</span>
      </Link>
    </section>
  )
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-border py-4">
      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{value}</dd>
    </div>
  )
}