import { createClient } from "@/lib/supabase/server"

export type RoomTypeRow = {
  id: string
  name: string
  description: string | null
  base_price: number
  capacity: number
  bed_type: string | null
}

export async function getRoomTypes(hotelId: string): Promise<RoomTypeRow[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("room_types")
    .select("id,name,description,base_price,capacity,bed_type")
    .eq("hotel_id", hotelId)
    .order("base_price", { ascending: true })

  if (error) throw new Error(`Failed to load room types: ${error.message}`)

  return (data ?? []).map((rt) => ({
    ...rt,
    base_price: Number(rt.base_price),
  }))
}