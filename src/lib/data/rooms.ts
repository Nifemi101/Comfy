import { createClient } from "@/lib/supabase/server"
import { one, type RoomStatus } from "./dashboard"

export const ROOM_STATUSES: readonly RoomStatus[] = [
  "available",
  "occupied",
  "maintenance",
  "out_of_order",
]

export type RoomOccupant = {
  bookingId: string
  guestName: string | null
  checkOut: string
}

export type RoomListRow = {
  id: string
  room_number: string
  floor: number | null
  status: RoomStatus
  room_type_name: string | null
  bed_type: string | null
  capacity: number | null
  base_price: number | null
  occupant: RoomOccupant | null
}

// room_type_id is `not null` with a composite foreign key to room_types, so
// !inner never drops a room.
const LIST_SELECT =
  "id,room_number,floor,status,room_types!inner(name,bed_type,capacity,base_price)"

type RawRoomType = {
  name: string
  bed_type: string | null
  capacity: number
  base_price: number | string
}

type RawRoom = {
  id: string
  room_number: string
  floor: number | null
  status: RoomStatus
  room_types: RawRoomType | RawRoomType[] | null
}

type RawOccupant = {
  id: string
  room_id: string | null
  check_out: string
  guests: { full_name: string } | { full_name: string }[] | null
}

export function parseRoomStatus(value: string | undefined) {
  return ROOM_STATUSES.find((status) => status === value)
}

export async function getRooms({
  hotelId,
  status,
}: {
  hotelId: string
  status?: RoomStatus
}): Promise<{
  rows: RoomListRow[]
  counts: Record<RoomStatus, number>
  total: number
}> {
  const supabase = await createClient()

  const [roomsRes, occupantsRes] = await Promise.all([
    supabase
      .from("rooms")
      .select(LIST_SELECT)
      .eq("hotel_id", hotelId)
      .order("floor", { ascending: true })
      .order("room_number", { ascending: true }),

    supabase
      .from("bookings")
      .select("id,room_id,check_out,guests(full_name)")
      .eq("hotel_id", hotelId)
      .eq("status", "checked_in")
      .not("room_id", "is", null),
  ])

  if (roomsRes.error) throw new Error(`Failed to load rooms: ${roomsRes.error.message}`)
  if (occupantsRes.error) {
    throw new Error(`Failed to load room occupants: ${occupantsRes.error.message}`)
  }

  const occupants = new Map<string, RoomOccupant>()
  for (const raw of (occupantsRes.data ?? []) as unknown as RawOccupant[]) {
    if (!raw.room_id) continue
    occupants.set(raw.room_id, {
      bookingId: raw.id,
      guestName: one(raw.guests)?.full_name ?? null,
      checkOut: raw.check_out,
    })
  }

  const all = ((roomsRes.data ?? []) as unknown as RawRoom[]).map((raw) => {
    const type = one(raw.room_types)
    return {
      id: raw.id,
      room_number: raw.room_number,
      floor: raw.floor,
      status: raw.status,
      room_type_name: type?.name ?? null,
      bed_type: type?.bed_type ?? null,
      capacity: type?.capacity ?? null,
      base_price: type ? Number(type.base_price) : null,
      occupant: occupants.get(raw.id) ?? null,
    }
  })

  const counts: Record<RoomStatus, number> = {
    available: 0,
    occupied: 0,
    maintenance: 0,
    out_of_order: 0,
  }
  for (const room of all) counts[room.status] += 1

  return {
    rows: status ? all.filter((room) => room.status === status) : all,
    counts,
    total: all.length,
  }
}

export type AvailableRoom = { id: string; room_number: string; floor: number | null }

export async function getAvailableRoomsForType(
  hotelId: string,
  roomTypeId: string
): Promise<AvailableRoom[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("rooms")
    .select("id,room_number,floor")
    .eq("hotel_id", hotelId)
    .eq("room_type_id", roomTypeId)
    .eq("status", "available")
    .order("room_number", { ascending: true })

  if (error) throw new Error(`Failed to load available rooms: ${error.message}`)
  return data ?? []
}