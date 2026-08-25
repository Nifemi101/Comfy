"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { publicBookingSchema } from "@/lib/validations/public-booking"

export async function createBooking(prevState: unknown, formData: FormData) {
  const parsed = publicBookingSchema.safeParse({
    room_type_id: formData.get("room_type_id"),
    check_in: formData.get("check_in"),
    check_out: formData.get("check_out"),
    guests_count: formData.get("guests_count"),
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." }
  }

  const { room_type_id, check_in, check_out, guests_count, full_name, email, phone } =
    parsed.data

  // Reading room_types is publicly allowed — the regular client is fine here.
  // This also re-fetches price/capacity server-side rather than trusting
  // anything the browser sent.
  const supabase = await createClient()

  const { data: roomType } = await supabase
    .from("room_types")
    .select("id,hotel_id,name,base_price,capacity")
    .eq("id", room_type_id)
    .maybeSingle()

  if (!roomType) return { error: "This room type could not be found." }
  if (guests_count > roomType.capacity) {
    return { error: `${roomType.name} sleeps up to ${roomType.capacity} guests.` }
  }

  const nights = Math.round((Date.parse(check_out) - Date.parse(check_in)) / 86_400_000)
  if (nights < 1) return { error: "Check-out must be after check-in." }

  const todayIso = new Date().toISOString().slice(0, 10)
  if (check_in < todayIso) return { error: "Check-in can't be in the past." }

  const { count: totalRooms } = await supabase
    .from("rooms")
    .select("id", { count: "exact", head: true })
    .eq("room_type_id", room_type_id)

  const { count: overlapping } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("room_type_id", room_type_id)
    .in("status", ["pending", "confirmed", "checked_in"])
    .lt("check_in", check_out)
    .gt("check_out", check_in)

  if (!totalRooms || (overlapping ?? 0) >= totalRooms) {
    return { error: `${roomType.name} is fully booked for those dates. Try different dates.` }
  }

  const totalAmount = nights * roomType.base_price

  // guests/bookings have no anon insert policy on purpose — a public visitor has
  // no session to authenticate an insert with, so this step needs the
  // service-role client. Everything above this line is the validation that
  // earns that access.
  const admin = createAdminClient()

  const { data: guest, error: guestError } = await admin
    .from("guests")
    .insert({ full_name, email, phone: phone || null })
    .select("id")
    .single()

  if (guestError || !guest) return { error: "Something went wrong. Please try again." }

  const { data: booking, error: bookingError } = await admin
    .from("bookings")
    .insert({
      hotel_id: roomType.hotel_id,
      room_type_id,
      guest_id: guest.id,
      check_in,
      check_out,
      guests_count,
      status: "pending",
      total_amount: totalAmount,
      payment_status: "pending",
    })
    .select("id")
    .single()

  if (bookingError || !booking) return { error: "Something went wrong. Please try again." }

  redirect(`/booking/confirmation?id=${booking.id}`)
}