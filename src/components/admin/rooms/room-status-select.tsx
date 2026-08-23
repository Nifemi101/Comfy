"use client"

import { useTransition } from "react"
import { updateRoomStatus } from "@/lib/actions/rooms"
import { ROOM_STATUSES } from "@/lib/constants/room-status"
import { roomStatusLabel } from "@/components/admin/dashboard/primitives"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { RoomStatus } from "@/lib/data/dashboard"

export function RoomStatusSelect({ roomId, status }: { roomId: string; status: RoomStatus }) {
  const [isPending, startTransition] = useTransition()

  return (
    <Select
      value={status}
      onValueChange={(next) => {
        if (!next) return
        startTransition(async () => {
          await updateRoomStatus(roomId, next)
        })
      }}
      disabled={isPending}
    >
      <SelectTrigger className="h-8 w-auto text-xs" aria-label="Change room status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ROOM_STATUSES.map((s) => (
          <SelectItem key={s} value={s}>
            {roomStatusLabel(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}