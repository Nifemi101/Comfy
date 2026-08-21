import { CalendarCheck } from "lucide-react"

import { BookingsList } from "@/components/admin/bookings/bookings-list"
import { bookingStatusLabel } from "@/components/admin/dashboard/primitives"
import { Card, CardContent } from "@/components/ui/card"
import {
  getBookings,
  parseBookingStatus,
  parsePage,
} from "@/lib/data/bookings"
import { getAdminContext } from "@/lib/data/dashboard"

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [context, params] = await Promise.all([getAdminContext(), searchParams])
  if (!context?.isAdmin) return null

  const status = parseBookingStatus(first(params.status))
  const q = first(params.q)?.trim().slice(0, 100) || undefined
  const page = parsePage(first(params.page))

  const header = (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Every reservation at {context.hotel?.name ?? "your hotel"}, newest first.
      </p>
    </div>
  )

  if (!context.hotel) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CalendarCheck className="size-6 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">No hotel set up yet</p>
              <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                Create a hotel record with room types and rooms before
                reservations can be taken.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { rows, total } = await getBookings({
    hotelId: context.hotel.id,
    status,
    q,
    page,
  })

  const noun = total === 1 ? "booking" : "bookings"
  const summary = [
    status
      ? `${total} ${bookingStatusLabel(status).toLowerCase()} ${noun}`
      : `${total} ${noun}`,
    q ? `matching “${q}”` : null,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {header}
        <p className="text-sm text-muted-foreground tabular-nums">{summary}</p>
      </div>

      <BookingsList
        rows={rows}
        total={total}
        status={status}
        q={q}
        page={page}
        currency={context.currency}
      />
    </div>
  )
}
