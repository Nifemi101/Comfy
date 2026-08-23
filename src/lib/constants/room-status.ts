import type { RoomStatus } from "@/lib/data/dashboard"

export const ROOM_STATUSES: readonly RoomStatus[] = [
  "available",
  "occupied",
  "maintenance",
  "out_of_order",
]