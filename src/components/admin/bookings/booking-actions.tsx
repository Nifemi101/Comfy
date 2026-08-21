"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { confirmBooking, cancelBooking, checkOutBooking } from "@/lib/actions/bookings"
import { CheckInDialog } from "./check-in-dialog"
import type { BookingDetail } from "@/lib/data/bookings"
import type { AvailableRoom } from "@/lib/data/rooms"

export function BookingActions({
  booking,
  availableRooms,
}: {
  booking: BookingDetail
  availableRooms: AvailableRoom[]
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  function run(action: () => Promise<{ error?: string; success?: boolean }>) {
    setError(null)
    startTransition(async () => {
      const result = await action()
      if (result?.error) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {booking.status === "pending" && (
          <Button size="sm" disabled={isPending} onClick={() => run(() => confirmBooking(booking.id))}>
            Confirm booking
          </Button>
        )}
        {booking.status === "confirmed" && (
          <CheckInDialog bookingId={booking.id} availableRooms={availableRooms} />
        )}
        {booking.status === "checked_in" && (
          <Button size="sm" disabled={isPending} onClick={() => run(() => checkOutBooking(booking.id))}>
            Check out
          </Button>
        )}
        {(booking.status === "pending" || booking.status === "confirmed") && (
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() => run(() => cancelBooking(booking.id))}
          >
            Cancel booking
          </Button>
        )}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}