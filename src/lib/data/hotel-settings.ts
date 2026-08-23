import { createClient } from "@/lib/supabase/server"

export type HotelProfile = {
  id: string
  name: string
  description: string | null
  address: string | null
  city: string | null
  country: string | null
  phone: string | null
  email: string | null
  check_in_time: string
  check_out_time: string
}

export type HotelSettingsRow = {
  currency: string
  timezone: string
  tax_percentage: number
  service_charge_percentage: number
  cancellation_policy: string | null
  booking_policy: string | null
}

export async function getHotelSettings(
  hotelId: string
): Promise<{ profile: HotelProfile; settings: HotelSettingsRow } | null> {
  const supabase = await createClient()

  const [{ data: hotel }, { data: settings }] = await Promise.all([
    supabase
      .from("hotels")
      .select(
        "id,name,description,address,city,country,phone,email,check_in_time,check_out_time"
      )
      .eq("id", hotelId)
      .maybeSingle(),
    supabase
      .from("hotel_settings")
      .select(
        "currency,timezone,tax_percentage,service_charge_percentage,cancellation_policy,booking_policy"
      )
      .eq("hotel_id", hotelId)
      .maybeSingle(),
  ])

  if (!hotel) return null

  return {
    profile: hotel,
    settings: {
      currency: settings?.currency ?? "NGN",
      timezone: settings?.timezone ?? "Africa/Lagos",
      tax_percentage: Number(settings?.tax_percentage ?? 0),
      service_charge_percentage: Number(settings?.service_charge_percentage ?? 0),
      cancellation_policy: settings?.cancellation_policy ?? null,
      booking_policy: settings?.booking_policy ?? null,
    },
  }
}