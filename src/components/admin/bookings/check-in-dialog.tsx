"use client"

import { useActionState, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { checkInBooking } from "@/lib/actions/bookings"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { AvailableRoom } from "@/lib/data/rooms"

export function CheckInDialog({
  bookingId,
  availableRooms,
}: {
  bookingId: string
  availableRooms: AvailableRoom[]
}) {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(checkInBooking, undefined)
  const router = useRouter()

  useEffect(() => {
    if (state?.success) {
      setOpen(false)
      router.refresh()
    }
  }, [state, router])

  if (availableRooms.length === 0) {
    return (
      <Button size="sm" disabled title="No available rooms of this type">
        Check in
      </Button>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>Check in</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign a room</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="booking_id" value={bookingId} />
          <div className="space-y-2">
            <Label htmlFor="room_id">Room</Label>
            <select
              id="room_id"
              name="room_id"
              required
              defaultValue=""
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="" disabled>
                Select a room
              </option>
              {availableRooms.map((room) => (
                <option key={room.id} value={room.id}>
                  Room {room.room_number}
                  {room.floor != null ? ` · Floor ${room.floor}` : ""}
                </option>
              ))}
            </select>
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Checking in…" : "Confirm check-in"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}