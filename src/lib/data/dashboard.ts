import { cache } from "react"

import { createClient } from "@/lib/supabase/server"
import {
  addDays,
  addMonths,
  startOfMonth,
  todayInTimeZone,
  zonedDayStartUTC,
} from "@/lib/format"

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"

export type PaymentStatus = "pending" | "paid" | "refunded" | "failed"

export type RoomStatus = "available" | "occupied" | "maintenance" | "out_of_order"

export type AdminRole = "owner" | "manager" | "staff"

export type BookingRow = {
  id: string
  check_in: string
  check_out: string
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number
  guest_name: string | null
  room_type_name: string | null
  room_number: string | null
}

export type DashboardData = {
  revenue: { total: number; previous: number; deltaPct: number | null }
  revenueSeries: { date: string; total: number }[]
  rooms: Record<RoomStatus, number> & { total: number; occupancyPct: number }
  arrivals: BookingRow[]
  departures: BookingRow[]
  recentBookings: BookingRow[]
  pending: { rows: BookingRow[]; total: number }
  today: string
  checkInTime: string | null
  checkOutTime: string | null
}

const BOOKING_SELECT =
  "id,check_in,check_out,status,payment_status,total_amount,guests(full_name),room_types(name),rooms(room_number)"

type RawBooking = {
  id: string
  check_in: string
  check_out: string
  status: BookingStatus
  payment_status: PaymentStatus
  total_amount: number | string
  guests: { full_name: string } | { full_name: string }[] | null
  room_types: { name: string } | { name: string }[] | null
  rooms: { room_number: string } | { room_number: string }[] | null
}

// PostgREST returns a to-one embed as an object, but falls back to an array when
// it cannot infer cardinality — which it can't always do through the composite
// (room_id, hotel_id, room_type_id) foreign key on bookings.
export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function toBookingRow(raw: RawBooking): BookingRow {
  return {
    id: raw.id,
    check_in: raw.check_in,
    check_out: raw.check_out,
    status: raw.status,
    payment_status: raw.payment_status,
    total_amount: Number(raw.total_amount),
    guest_name: one(raw.guests)?.full_name ?? null,
    room_type_name: one(raw.room_types)?.name ?? null,
    room_number: one(raw.rooms)?.room_number ?? null,
  }
}

export type AdminContext = {
  email: string
  isAdmin: boolean
  fullName: string | null
  role: AdminRole | null
  hotel: {
    id: string
    name: string
    check_in_time: string | null
    check_out_time: string | null
  } | null
  currency: string
  timezone: string
}

export const getAdminContext = cache(async (): Promise<AdminContext | null> => {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: admin } = await supabase
    .from("admins")
    .select("full_name,role,hotel_id")
    .eq("user_id", user.id)
    .maybeSingle()

  const base = {
    email: user.email ?? "",
    isAdmin: Boolean(admin),
    fullName: admin?.full_name ?? null,
    role: (admin?.role as AdminRole | undefined) ?? null,
    currency: "NGN",
    timezone: "Africa/Lagos",
  }

  if (!admin) return { ...base, hotel: null }

  // A null hotel_id marks a cross-hotel owner, who lands on the earliest hotel.
  const hotelQuery = supabase
    .from("hotels")
    .select("id,name,check_in_time,check_out_time")
    .order("created_at", { ascending: true })
    .limit(1)

  const { data: hotels } = admin.hotel_id
    ? await hotelQuery.eq("id", admin.hotel_id)
    : await hotelQuery

  const hotel = hotels?.[0] ?? null
  if (!hotel) return { ...base, hotel: null }

  const { data: settings } = await supabase
    .from("hotel_settings")
    .select("currency,timezone")
    .eq("hotel_id", hotel.id)
    .maybeSingle()

  return {
    ...base,
    hotel,
    currency: settings?.currency ?? base.currency,
    timezone: settings?.timezone ?? base.timezone,
  }
})

export async function getDashboardData(
  context: AdminContext & { hotel: NonNullable<AdminContext["hotel"]> }
): Promise<DashboardData> {
  const supabase = await createClient()
  const { hotel, timezone } = context

  const today = todayInTimeZone(timezone)
  const monthStart = startOfMonth(today)
  const previousMonthStart = addMonths(monthStart, -1)
  const seriesStart = addDays(today, -6)

  const [paymentsRes, roomsRes, arrivalsRes, departuresRes, recentRes, pendingRes] =
    await Promise.all([
      supabase
        .from("payments")
        .select("amount,created_at,bookings!inner(hotel_id)")
        .eq("bookings.hotel_id", hotel.id)
        .eq("status", "paid")
        .gte("created_at", zonedDayStartUTC(previousMonthStart, timezone)),

      supabase.from("rooms").select("status").eq("hotel_id", hotel.id),

      supabase
        .from("bookings")
        .select(BOOKING_SELECT)
        .eq("hotel_id", hotel.id)
        .eq("check_in", today)
        .in("status", ["pending", "confirmed", "checked_in"])
        .order("check_in", { ascending: true }),

      supabase
        .from("bookings")
        .select(BOOKING_SELECT)
        .eq("hotel_id", hotel.id)
        .eq("check_out", today)
        .in("status", ["confirmed", "checked_in", "checked_out"])
        .order("check_out", { ascending: true }),

      supabase
        .from("bookings")
        .select(BOOKING_SELECT)
        .eq("hotel_id", hotel.id)
        .order("created_at", { ascending: false })
        .limit(6),

      supabase
        .from("bookings")
        .select(BOOKING_SELECT, { count: "exact" })
        .eq("hotel_id", hotel.id)
        .eq("status", "pending")
        .order("check_in", { ascending: true })
        .limit(4),
    ])

  const monthStartInstant = zonedDayStartUTC(monthStart, timezone)
  const seriesStartInstant = zonedDayStartUTC(seriesStart, timezone)

  const payments = (paymentsRes.data ?? []) as {
    amount: number | string
    created_at: string
  }[]

  let total = 0
  let previous = 0
  const byDay = new Map<string, number>()

  for (const payment of payments) {
    const amount = Number(payment.amount)
    if (payment.created_at >= monthStartInstant) total += amount
    else previous += amount

    if (payment.created_at >= seriesStartInstant) {
      const day = todayInTimeZone(timezone, new Date(payment.created_at))
      byDay.set(day, (byDay.get(day) ?? 0) + amount)
    }
  }

  const revenueSeries = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(seriesStart, i)
    return { date, total: byDay.get(date) ?? 0 }
  })

  const roomStatuses = (roomsRes.data ?? []) as { status: RoomStatus }[]
  const counts: Record<RoomStatus, number> = {
    available: 0,
    occupied: 0,
    maintenance: 0,
    out_of_order: 0,
  }
  for (const room of roomStatuses) counts[room.status] += 1

  const totalRooms = roomStatuses.length

  return {
    revenue: {
      total,
      previous,
      deltaPct: previous > 0 ? ((total - previous) / previous) * 100 : null,
    },
    revenueSeries,
    rooms: {
      ...counts,
      total: totalRooms,
      occupancyPct: totalRooms > 0 ? (counts.occupied / totalRooms) * 100 : 0,
    },
    arrivals: ((arrivalsRes.data ?? []) as unknown as RawBooking[]).map(toBookingRow),
    departures: ((departuresRes.data ?? []) as unknown as RawBooking[]).map(toBookingRow),
    recentBookings: ((recentRes.data ?? []) as unknown as RawBooking[]).map(toBookingRow),
    pending: {
      rows: ((pendingRes.data ?? []) as unknown as RawBooking[]).map(toBookingRow),
      total: pendingRes.count ?? 0,
    },
    today,
    checkInTime: hotel.check_in_time,
    checkOutTime: hotel.check_out_time,
  }
}
