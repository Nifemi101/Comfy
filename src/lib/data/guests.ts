import { createClient } from "@/lib/supabase/server"

export type GuestListRow = {
  id: string
  full_name: string
  email: string
  phone: string | null
  bookings_count: number
  total_spent: number
  last_stay: string | null
}

export const GUESTS_PER_PAGE = 20

type RawBookingWithGuest = {
  guest_id: string
  total_amount: number | string
  check_in: string
  guests:
    | { id: string; full_name: string; email: string; phone: string | null }
    | { id: string; full_name: string; email: string; phone: string | null }[]
    | null
}

export async function getGuests({
  hotelId,
  q,
  page,
}: {
  hotelId: string
  q?: string
  page: number
}): Promise<{ rows: GuestListRow[]; total: number }> {
  const supabase = await createClient()

  // guests has no hotel_id — a guest belongs to a hotel only through their
  // bookings, so this hotel's guest list is derived from bookings, not
  // queried off `guests` directly. See note on the RLS gap that makes this
  // scoping matter, not just convenient.
  let query = supabase
    .from("bookings")
    .select("guest_id,total_amount,check_in,guests!inner(id,full_name,email,phone)")
    .eq("hotel_id", hotelId)

  if (q) query = query.ilike("guests.full_name", `%${q}%`)

  const { data, error } = await query
  if (error) throw new Error(`Failed to load guests: ${error.message}`)

  const byGuest = new Map<string, GuestListRow>()

  for (const raw of (data ?? []) as unknown as RawBookingWithGuest[]) {
    const guest = Array.isArray(raw.guests) ? raw.guests[0] : raw.guests
    if (!guest) continue

    const amount = Number(raw.total_amount)
    const existing = byGuest.get(guest.id)

    if (existing) {
      existing.bookings_count += 1
      existing.total_spent += amount
      if (raw.check_in > (existing.last_stay ?? "")) existing.last_stay = raw.check_in
    } else {
      byGuest.set(guest.id, {
        id: guest.id,
        full_name: guest.full_name,
        email: guest.email,
        phone: guest.phone,
        bookings_count: 1,
        total_spent: amount,
        last_stay: raw.check_in,
      })
    }
  }

  const all = Array.from(byGuest.values()).sort((a, b) =>
    (b.last_stay ?? "").localeCompare(a.last_stay ?? "")
  )

  const total = all.length
  const from = (page - 1) * GUESTS_PER_PAGE
  const rows = all.slice(from, from + GUESTS_PER_PAGE)

  return { rows, total }
}