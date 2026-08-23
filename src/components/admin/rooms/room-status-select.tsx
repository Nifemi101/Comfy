"use client"

import { useTransition } from "react"
import { updateRoomStatus } from "@/lib/actions/rooms"
import { ROOM_STATUSES } from "@/lib/constants/room-status"
import { roomStatusLabel } from "@/components/admin/dashboard/primitives"
import type { RoomStatus } from "@/lib/data/dashboard"

export function RoomStatusSelect({ roomId, status }: { roomId: string; status: RoomStatus }) {
  const [isPending, startTransition] = useTransition()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as RoomStatus
    startTransition(async () => {
      await updateRoomStatus(roomId, next)
    })
  }

  return (
    <select
      value={status}
      onChange={handleChange}
      disabled={isPending}
      aria-label="Change room status"
      className="h-8 rounded-md border border-input bg-transparent px-2 text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
    >
      {ROOM_STATUSES.map((s) => (
        <option key={s} value={s}>
          {roomStatusLabel(s)}
        </option>
      ))}
    </select>
  )
}