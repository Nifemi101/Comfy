"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import {
  hotelProfileSchema,
  hotelRegionalSchema,
  hotelPoliciesSchema,
} from "@/lib/validations/hotel-settings"
import { revalidatePath } from "next/cache"

export async function updateHotelProfile(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return { error: "Not authorized." }

  const parsed = hotelProfileSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    address: formData.get("address"),
    city: formData.get("city"),
    country: formData.get("country"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    check_in_time: formData.get("check_in_time"),
    check_out_time: formData.get("check_out_time"),
  })

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("hotels")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      country: parsed.data.country || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      check_in_time: parsed.data.check_in_time,
      check_out_time: parsed.data.check_out_time,
    })
    .eq("id", context.hotel.id)

  if (error) return { error: error.message }

  revalidatePath("/admin/settings")
  revalidatePath("/admin")
  return { success: true }
}

export async function updateHotelRegional(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return { error: "Not authorized." }

  const parsed = hotelRegionalSchema.safeParse({
    currency: formData.get("currency"),
    timezone: formData.get("timezone"),
    tax_percentage: formData.get("tax_percentage"),
    service_charge_percentage: formData.get("service_charge_percentage"),
  })

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." }

  const supabase = await createClient()
  // upsert, not update — a hotel_settings row should already exist from setup,
  // but this way the form still works even if that row were ever missing.
  const { error } = await supabase.from("hotel_settings").upsert(
    {
      hotel_id: context.hotel.id,
      currency: parsed.data.currency,
      timezone: parsed.data.timezone,
      tax_percentage: parsed.data.tax_percentage,
      service_charge_percentage: parsed.data.service_charge_percentage,
    },
    { onConflict: "hotel_id" }
  )

  if (error) return { error: error.message }

  revalidatePath("/admin/settings")
  revalidatePath("/admin")
  revalidatePath("/rooms")
  return { success: true }
}

export async function updateHotelPolicies(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return { error: "Not authorized." }

  const parsed = hotelPoliciesSchema.safeParse({
    cancellation_policy: formData.get("cancellation_policy"),
    booking_policy: formData.get("booking_policy"),
  })

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." }

  const supabase = await createClient()
  const { error } = await supabase.from("hotel_settings").upsert(
    {
      hotel_id: context.hotel.id,
      cancellation_policy: parsed.data.cancellation_policy || null,
      booking_policy: parsed.data.booking_policy || null,
    },
    { onConflict: "hotel_id" }
  )

  if (error) return { error: error.message }

  revalidatePath("/admin/settings")
  return { success: true }
}