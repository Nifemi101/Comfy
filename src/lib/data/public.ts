import { createClient } from "@/lib/supabase/server"

export type PublicHotel = {
  id: string
  name: string
  description: string | null
  currency: string
}

export async function getPublicHotel(): Promise<PublicHotel | null> {
  const supabase = await createClient()

  const { data: hotel } = await supabase
    .from("hotels")
    .select("id,name,description")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle()

  if (!hotel) return null

  const { data: settings } = await supabase
    .from("hotel_settings")
    .select("currency")
    .eq("hotel_id", hotel.id)
    .maybeSingle()

  return { ...hotel, currency: settings?.currency ?? "NGN" }
}

export type PublicRoomType = {
  id: string
  name: string
  description: string | null
  base_price: number
  capacity: number
  bed_type: string | null
  images: { url: string; is_cover: boolean }[]
}

type RawPublicRoomType = {
  id: string
  name: string
  description: string | null
  base_price: number | string
  capacity: number
  bed_type: string | null
  room_images: { url: string; is_cover: boolean; sort_order: number }[] | null
}

export async function getPublicRoomTypes(hotelId: string): Promise<PublicRoomType[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("room_types")
    .select(
      "id,name,description,base_price,capacity,bed_type,room_images(url,is_cover,sort_order)"
    )
    .eq("hotel_id", hotelId)
    .order("base_price", { ascending: true })

  if (error) throw new Error(`Failed to load rooms: ${error.message}`)

  return ((data ?? []) as unknown as RawPublicRoomType[]).map((rt) => ({
    id: rt.id,
    name: rt.name,
    description: rt.description,
    base_price: Number(rt.base_price),
    capacity: rt.capacity,
    bed_type: rt.bed_type,
    images: (rt.room_images ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({ url: img.url, is_cover: img.is_cover })),
  }))
}