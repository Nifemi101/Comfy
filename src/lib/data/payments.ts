import { createClient } from "@/lib/supabase/server"
import { one, type PaymentStatus } from "./dashboard"

export const PAYMENTS_PER_PAGE = 20

export type PaymentListRow = {
  id: string
  amount: number
  method: string | null
  status: PaymentStatus
  reference: string | null
  created_at: string
  booking_id: string
  guest_name: string | null
  room_type_name: string | null
}

type RawPaymentBooking = {
  guests: { full_name: string } | { full_name: string }[] | null
  room_types: { name: string } | { name: string }[] | null
}

type RawPayment = {
  id: string
  amount: number | string
  method: string | null
  status: PaymentStatus
  reference: string | null
  created_at: string
  booking_id: string
  bookings: RawPaymentBooking | RawPaymentBooking[] | null
}

const LIST_SELECT =
  "id,amount,method,status,reference,created_at,booking_id,bookings!inner(hotel_id,guests(full_name),room_types(name))"

export async function getPayments({
  hotelId,
  page,
}: {
  hotelId: string
  page: number
}): Promise<{ rows: PaymentListRow[]; total: number; totalCollected: number }> {
  const supabase = await createClient()
  const from = (page - 1) * PAYMENTS_PER_PAGE

  const [{ data, count, error }, { data: collectedRows }] = await Promise.all([
    supabase
      .from("payments")
      .select(LIST_SELECT, { count: "exact" })
      .eq("bookings.hotel_id", hotelId)
      .order("created_at", { ascending: false })
      .range(from, from + PAYMENTS_PER_PAGE - 1),

    supabase
      .from("payments")
      .select("amount,bookings!inner(hotel_id)")
      .eq("bookings.hotel_id", hotelId)
      .eq("status", "paid"),
  ])

  if (error) throw new Error(`Failed to load payments: ${error.message}`)

  const totalCollected = ((collectedRows ?? []) as { amount: number | string }[]).reduce(
    (sum, row) => sum + Number(row.amount),
    0
  )

  const rows = ((data ?? []) as unknown as RawPayment[]).map((raw) => {
    const booking = one(raw.bookings)
    return {
      id: raw.id,
      amount: Number(raw.amount),
      method: raw.method,
      status: raw.status,
      reference: raw.reference,
      created_at: raw.created_at,
      booking_id: raw.booking_id,
      guest_name: one(booking?.guests)?.full_name ?? null,
      room_type_name: one(booking?.room_types)?.name ?? null,
    }
  })

  return { rows, total: count ?? 0, totalCollected }
}

export type BookingPayment = {
  id: string
  amount: number
  method: string | null
  status: PaymentStatus
  reference: string | null
  created_at: string
}

export async function getBookingPayments(
  bookingId: string
): Promise<{ rows: BookingPayment[]; totalPaid: number }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("payments")
    .select("id,amount,method,status,reference,created_at")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(`Failed to load payments: ${error.message}`)

  const rows = (data ?? []).map((p) => ({ ...p, amount: Number(p.amount) }))
  const totalPaid = rows.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0)

  return { rows, totalPaid }
}