"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import { paymentSchema } from "@/lib/validations/payment"
import { revalidatePath } from "next/cache"

function revalidateAll(bookingId: string) {
  revalidatePath(`/admin/bookings/${bookingId}`)
  revalidatePath("/admin/payments")
  revalidatePath("/admin/bookings")
  revalidatePath("/admin")
}

export async function recordPayment(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return { error: "Not authorized." }

  const parsed = paymentSchema.safeParse({
    booking_id: formData.get("booking_id"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    reference: formData.get("reference"),
  })

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." }

  const supabase = await createClient()

  const { data: booking } = await supabase
    .from("bookings")
    .select("id,total_amount")
    .eq("id", parsed.data.booking_id)
    .eq("hotel_id", context.hotel.id)
    .maybeSingle()

  if (!booking) return { error: "Booking not found." }

  const { error: insertError } = await supabase.from("payments").insert({
    booking_id: parsed.data.booking_id,
    amount: parsed.data.amount,
    method: parsed.data.method,
    reference: parsed.data.reference || null,
    status: "paid",
  })

  if (insertError) return { error: insertError.message }

  const { data: paidPayments } = await supabase
    .from("payments")
    .select("amount")
    .eq("booking_id", parsed.data.booking_id)
    .eq("status", "paid")

  const totalPaid = (paidPayments ?? []).reduce((sum, p) => sum + Number(p.amount), 0)

  if (totalPaid >= Number(booking.total_amount)) {
    await supabase
      .from("bookings")
      .update({ payment_status: "paid" })
      .eq("id", parsed.data.booking_id)
  }

  revalidateAll(parsed.data.booking_id)
  return { success: true }
}

export async function refundPayment(paymentId: string, bookingId: string) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return { error: "Not authorized." }

  const supabase = await createClient()

  const { data: payment } = await supabase
    .from("payments")
    .select("id,status,bookings!inner(hotel_id)")
    .eq("id", paymentId)
    .eq("bookings.hotel_id", context.hotel.id)
    .maybeSingle()

  if (!payment) return { error: "Payment not found." }
  if (payment.status !== "paid") return { error: "Only a paid payment can be refunded." }

  const { error } = await supabase
    .from("payments")
    .update({ status: "refunded" })
    .eq("id", paymentId)

  if (error) return { error: error.message }

  await supabase.from("bookings").update({ payment_status: "refunded" }).eq("id", bookingId)

  revalidateAll(bookingId)
  return { success: true }
}