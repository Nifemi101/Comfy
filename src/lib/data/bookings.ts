import { createClient } from "@/lib/supabase/server"
import { one, type BookingStatus, type PaymentStatus } from "./dashboard"

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  "pending",
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
]

export const BOOKINGS_PER_PAGE = 20

export type BookingListRow = {
  id: string
  check_in: string
  check_out: string
  guests_count: number
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number
  guest_name: string | null
  guest_email: string | null
  room_type_name: string | null
  room_number: string | null
}

// guest_id is `not null` with a foreign key to guests, so !inner never drops a
// booking — it is what lets a filter on guests.full_name narrow the parent rows.
const LIST_SELECT =
  "id,check_in,check_out,guests_count,status,payment_status,total_amount,guests!inner(full_name,email),room_types(name),rooms(room_number)"

type RawListBooking = {
  id: string
  check_in: string
  check_out: string
  guests_count: number
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number | string
  guests:
    | { full_name: string; email: string }
    | { full_name: string; email: string }[]
    | null
  room_types: { name: string } | { name: string }[] | null
  rooms: { room_number: string } | { room_number: string }[] | null
}

function toListRow(raw: RawListBooking): BookingListRow {
  const guest = one(raw.guests)
  return {
    id: raw.id,
    check_in: raw.check_in,
    check_out: raw.check_out,
    guests_count: raw.guests_count,
    status: raw.status,
    payment_status: raw.payment_status,
    total_amount: Number(raw.total_amount),
    guest_name: guest?.full_name ?? null,
    guest_email: guest?.email ?? null,
    room_type_name: one(raw.room_types)?.name ?? null,
    room_number: one(raw.rooms)?.room_number ?? null,
  }
}

export function parseBookingStatus(value: string | undefined) {
  return BOOKING_STATUSES.find((status) => status === value)
}

export function parsePage(value: string | undefined) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

export async function getBookings({
  hotelId,
  status,
  q,
  page,
}: {
  hotelId: string
  status?: BookingStatus
  q?: string
  page: number
}): Promise<{ rows: BookingListRow[]; total: number }> {
  const supabase = await createClient()
  const from = (page - 1) * BOOKINGS_PER_PAGE

  let query = supabase
    .from("bookings")
    .select(LIST_SELECT, { count: "exact" })
    .eq("hotel_id", hotelId)
    .order("created_at", { ascending: false })
    .range(from, from + BOOKINGS_PER_PAGE - 1)

  if (status) query = query.eq("status", status)
  if (q) query = query.ilike("guests.full_name", `%${q}%`)

  const { data, count, error } = await query
  if (error) throw new Error(`Failed to load bookings: ${error.message}`)

  return {
    rows: ((data ?? []) as unknown as RawListBooking[]).map(toListRow),
    total: count ?? 0,
  }
}

export type BookingDetail = {
  id: string
  hotel_id: string
  check_in: string
  check_out: string
  guests_count: number
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number
  created_at: string
  guest: { id: string; full_name: string; email: string; phone: string | null } | null
  room_type: {
    id: string
    name: string
    base_price: number
    bed_type: string | null
    capacity: number
  } | null
  room: { id: string; room_number: string; floor: number | null } | null
}

const DETAIL_SELECT =
  "id,hotel_id,check_in,check_out,guests_count,status,payment_status,total_amount,created_at,guests(id,full_name,email,phone),room_types(id,name,base_price,bed_type,capacity),rooms(id,room_number,floor)"

type RawBookingDetail = {
  id: string
  hotel_id: string
  check_in: string
  check_out: string
  guests_count: number
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number | string
  created_at: string
  guests:
    | { id: string; full_name: string; email: string; phone: string | null }
    | { id: string; full_name: string; email: string; phone: string | null }[]
    | null
  room_types:
    | { id: string; name: string; base_price: number | string; bed_type: string | null; capacity: number }
    | { id: string; name: string; base_price: number | string; bed_type: string | null; capacity: number }[]
    | null
  rooms:
    | { id: string; room_number: string; floor: number | null }
    | { id: string; room_number: string; floor: number | null }[]
    | null
}

export async function getBookingById(
  hotelId: string,
  id: string
): Promise<BookingDetail | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("bookings")
    .select(DETAIL_SELECT)
    .eq("hotel_id", hotelId)
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(`Failed to load booking: ${error.message}`)
  if (!data) return null

  const raw = data as unknown as RawBookingDetail
  const guest = one(raw.guests)
  const roomType = one(raw.room_types)
  const room = one(raw.rooms)

  return {
    id: raw.id,
    hotel_id: raw.hotel_id,
    check_in: raw.check_in,
    check_out: raw.check_out,
    guests_count: raw.guests_count,
    status: raw.status,
    payment_status: raw.payment_status,
    total_amount: Number(raw.total_amount),
    created_at: raw.created_at,
    guest,
    room_type: roomType ? { ...roomType, base_price: Number(roomType.base_price) } : null,
    room,
  }
}