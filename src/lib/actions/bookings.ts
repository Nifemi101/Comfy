"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext, type AdminContext } from "@/lib/data/dashboard"
import { revalidatePath } from "next/cache"

type HotelAdminContext = AdminContext & {
  hotel: NonNullable<AdminContext["hotel"]>
}

async function requireHotelAdmin(): Promise<HotelAdminContext> {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) {
    throw new Error("Not authorized.")
  }
  return context as HotelAdminContext
}

function revalidateBooking(id: string) {
  revalidatePath(`/admin/bookings/${id}`)
  revalidatePath("/admin/bookings")
  revalidatePath("/admin/rooms")
  revalidatePath("/admin")
}

export async function confirmBooking(bookingId: string) {
  const context = await requireHotelAdmin()
  const supabase = await createClient()

  const { error } = await supabase
    .from("bookings")
    .update({ status: "confirmed" })
    .eq("id", bookingId)
    .eq("hotel_id", context.hotel.id)
    .eq("status", "pending")

  if (error) return { error: error.message }
  revalidateBooking(bookingId)
  return { success: true }
}

export async function cancelBooking(bookingId: string) {
  const context = await requireHotelAdmin()
  const supabase = await createClient()

  const { data: booking } = await supabase
    .from("bookings")
    .select("room_id,status")
    .eq("id", bookingId)
    .eq("hotel_id", context.hotel.id)
    .maybeSingle()

  if (!booking) return { error: "Booking not found." }
  if (booking.status === "checked_out" || booking.status === "cancelled") {
    return { error: `Cannot cancel a ${booking.status} booking.` }
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId)

  if (error) return { error: error.message }

  if (booking.room_id) {
    await supabase.from("rooms").update({ status: "available" }).eq("id", booking.room_id)
  }

  revalidateBooking(bookingId)
  return { success: true }
}

export async function checkInBooking(prevState: unknown, formData: FormData) {
  const bookingId = formData.get("booking_id") as string
  const roomId = formData.get("room_id") as string
  if (!roomId) return { error: "Select a room to check the guest into." }

  const context = await requireHotelAdmin()
  const supabase = await createClient()

  const { data: booking } = await supabase
    .from("bookings")
    .select("status,room_type_id")
    .eq("id", bookingId)
    .eq("hotel_id", context.hotel.id)
    .maybeSingle()

  if (!booking) return { error: "Booking not found." }
  if (booking.status !== "confirmed") {
    return { error: "Only confirmed bookings can be checked in." }
  }

  const { data: room } = await supabase
    .from("rooms")
    .select("id,status,room_type_id")
    .eq("id", roomId)
    .eq("hotel_id", context.hotel.id)
    .maybeSingle()

  if (!room || room.status !== "available" || room.room_type_id !== booking.room_type_id) {
    return { error: "That room is no longer available for this room type." }
  }

  const { error: bookingError } = await supabase
    .from("bookings")
    .update({ status: "checked_in", room_id: roomId })
    .eq("id", bookingId)

  if (bookingError) return { error: bookingError.message }

  await supabase.from("rooms").update({ status: "occupied" }).eq("id", roomId)

  revalidateBooking(bookingId)
  return { success: true }
}

export async function checkOutBooking(bookingId: string) {
  const context = await requireHotelAdmin()
  const supabase = await createClient()

  const { data: booking } = await supabase
    .from("bookings")
    .select("status,room_id")
    .eq("id", bookingId)
    .eq("hotel_id", context.hotel.id)
    .maybeSingle()

  if (!booking) return { error: "Booking not found." }
  if (booking.status !== "checked_in") {
    return { error: "Only checked-in bookings can be checked out." }
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "checked_out" })
    .eq("id", bookingId)

  if (error) return { error: error.message }

  if (booking.room_id) {
    await supabase.from("rooms").update({ status: "available" }).eq("id", booking.room_id)
  }

  revalidateBooking(bookingId)
  return { success: true }
}