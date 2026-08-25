import { cache } from "react"
import { createClient } from "@/lib/supabase/server"

export type PublicHotel = {
  id: string
  name: string
  description: string | null
  address: string | null
  city: string | null
  country: string | null
  phone: string | null
  email: string | null
  currency: string
}

export const getPublicHotel = cache(async (): Promise<PublicHotel | null> => {
  const supabase = await createClient()

  const { data: hotel } = await supabase
    .from("hotels")
    .select("id,name,description,address,city,country,phone,email")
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
})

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

const ROOM_TYPE_SELECT =
  "id,name,description,base_price,capacity,bed_type,room_images(url,is_cover,sort_order)"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function mapRoomType(rt: RawPublicRoomType): PublicRoomType {
  return {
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
  }
}

export const getPublicRoomTypes = cache(
  async (hotelId: string): Promise<PublicRoomType[]> => {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("room_types")
      .select(ROOM_TYPE_SELECT)
      .eq("hotel_id", hotelId)
      .order("base_price", { ascending: true })

    if (error) throw new Error(`Failed to load rooms: ${error.message}`)

    return ((data ?? []) as unknown as RawPublicRoomType[]).map(mapRoomType)
  }
)

export const getPublicRoomType = cache(
  async (hotelId: string, id: string): Promise<PublicRoomType | null> => {
    if (!UUID_PATTERN.test(id)) return null

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("room_types")
      .select(ROOM_TYPE_SELECT)
      .eq("hotel_id", hotelId)
      .eq("id", id)
      .maybeSingle()

    if (error) throw new Error(`Failed to load room: ${error.message}`)
    if (!data) return null

    return mapRoomType(data as unknown as RawPublicRoomType)
  }
)