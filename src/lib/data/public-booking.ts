import { createAdminClient } from "@/lib/supabase/admin"
import { one } from "@/lib/data/dashboard"

export type BookingConfirmation = {
  id: string
  check_in: string
  check_out: string
  guests_count: number
  total_amount: number
  status: string
  guest_name: string | null
  guest_email: string | null
  room_type_name: string | null
  hotel_name: string | null
}

type RawGuest = { full_name: string; email: string }
type RawRoomType = { name: string }
type RawHotel = { name: string }

type RawBookingConfirmation = {
  id: string
  check_in: string
  check_out: string
  guests_count: number
  total_amount: number | string
  status: string
  guests: RawGuest | RawGuest[] | null
  room_types: RawRoomType | RawRoomType[] | null
  hotels: RawHotel | RawHotel[] | null
}

const CONFIRMATION_SELECT =
  "id,check_in,check_out,guests_count,total_amount,status,guests(full_name,email),room_types(name),hotels(name)"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getBookingConfirmation(
  bookingId: string
): Promise<BookingConfirmation | null> {
  if (!UUID_PATTERN.test(bookingId)) return null

  // Confirmation pages need to read one booking's own guest details without
  // a public SELECT policy on bookings (which would leak every guest's PII to
  // anyone). Safe here because it only ever runs server-side, scoped to one
  // unguessable id, never exposed as a general-purpose endpoint.
  const admin = createAdminClient()

  const { data, error } = await admin
    .from("bookings")
    .select(CONFIRMATION_SELECT)
    .eq("id", bookingId)
    .maybeSingle()

  if (error || !data) return null

  const raw = data as unknown as RawBookingConfirmation
  const guest = one(raw.guests)
  const roomType = one(raw.room_types)
  const hotel = one(raw.hotels)

  return {
    id: raw.id,
    check_in: raw.check_in,
    check_out: raw.check_out,
    guests_count: raw.guests_count,
    total_amount: Number(raw.total_amount),
    status: raw.status,
    guest_name: guest?.full_name ?? null,
    guest_email: guest?.email ?? null,
    room_type_name: roomType?.name ?? null,
    hotel_name: hotel?.name ?? null,
  }
}