import Link from "next/link"

import type { BookingRow } from "@/lib/data/dashboard"
import { bookingReference, formatCurrency } from "@/lib/format"
import {
  BookingStatusBadge,
  EmptyState,
  PaymentStatusBadge,
  Section,
} from "./primitives"

function BookingCard({
  booking,
  currency,
}: {
  booking: BookingRow
  currency: string
}) {
  return (
    <Link
      href={`/admin/bookings/${booking.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-muted/60"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">{bookingReference(booking.id)}</span>
        <PaymentStatusBadge status={booking.payment_status} />
      </div>
      <div className="mt-2 space-y-0.5">
        <p className="text-sm">{booking.guest_name ?? "Unknown guest"}</p>
        <p className="text-xs text-muted-foreground">{booking.room_type_name ?? "—"}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-sm font-medium tabular-nums">
          {formatCurrency(booking.total_amount, currency)}
        </span>
        <BookingStatusBadge status={booking.status} />
      </div>
    </Link>
  )
}

export function RecentBookings({
  rows,
  currency,
}: {
  rows: BookingRow[]
  currency: string
}) {
  return (
    <Section title="Recent bookings" actionHref="/admin/bookings">
      {rows.length === 0 ? (
        <EmptyState>No bookings yet.</EmptyState>
      ) : (
        <>
          {/* A 6-column table has no honest way to fit a 375px screen without
              scrolling or shrinking text past readable — mobile gets cards
              instead of this. */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Booking</th>
                  <th className="pb-2 pr-4 font-medium">Guest</th>
                  <th className="pb-2 pr-4 font-medium">Room type</th>
                  <th className="pb-2 pr-4 text-right font-medium">Amount</th>
                  <th className="pb-2 pr-4 font-medium">Payment</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b transition-colors last:border-0 hover:bg-muted/60"
                  >
                    <td className="py-2.5 pr-4">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="font-medium tabular-nums underline-offset-4 hover:underline"
                      >
                        {bookingReference(booking.id)}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">
                      {booking.guest_name ?? "Unknown guest"}
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      {booking.room_type_name ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      {formatCurrency(booking.total_amount, currency)}
                    </td>
                    <td className="py-2.5 pr-4">
                      <PaymentStatusBadge status={booking.payment_status} />
                    </td>
                    <td className="py-2.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((booking) => (
              <BookingCard key={booking.id} booking={booking} currency={currency} />
            ))}
          </div>
        </>
      )}
    </Section>
  )
}