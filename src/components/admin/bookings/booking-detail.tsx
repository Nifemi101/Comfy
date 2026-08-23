import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/dashboard/primitives"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookingActions } from "./booking-actions"
import { BookingPaymentsPanel } from "@/components/admin/payments/booking-payments-panel"
import type { BookingDetail as BookingDetailType } from "@/lib/data/bookings"
import type { AvailableRoom } from "@/lib/data/rooms"
import type { BookingPayment } from "@/lib/data/payments"
import { bookingReference, formatDateLong, nightsBetween } from "@/lib/format"

export function BookingDetail({
  booking,
  availableRooms,
  payments,
  totalPaid,
  currency,
}: {
  booking: BookingDetailType
  availableRooms: AvailableRoom[]
  payments: BookingPayment[]
  totalPaid: number
  currency: string
}) {
  const nights = nightsBetween(booking.check_in, booking.check_out)

  return (
    <div className="space-y-6">
      <Link
        href="/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Bookings
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {bookingReference(booking.id)}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Booked {formatDateLong(booking.created_at.slice(0, 10))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BookingStatusBadge status={booking.status} />
          <PaymentStatusBadge status={booking.payment_status} />
        </div>
      </div>

      <BookingActions booking={booking} availableRooms={availableRooms} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Guest</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">{booking.guest?.full_name ?? "Unknown guest"}</p>
            <p className="text-muted-foreground">{booking.guest?.email ?? "—"}</p>
            <p className="text-muted-foreground">{booking.guest?.phone ?? "—"}</p>
            <p className="pt-2 text-muted-foreground">
              {booking.guests_count} {booking.guests_count === 1 ? "guest" : "guests"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Stay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              {formatDateLong(booking.check_in)} – {formatDateLong(booking.check_out)}
            </p>
            <p className="text-muted-foreground">
              {nights} {nights === 1 ? "night" : "nights"}
            </p>
            <p className="pt-2 font-medium">{booking.room_type?.name ?? "—"}</p>
            <p className="text-muted-foreground">
              {booking.room ? `Room ${booking.room.room_number}` : "No room assigned yet"}
            </p>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <BookingPaymentsPanel
            bookingId={booking.id}
            payments={payments}
            totalPaid={totalPaid}
            totalAmount={booking.total_amount}
            currency={currency}
          />
        </div>
      </div>
    </div>
  )
}