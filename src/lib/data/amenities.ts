import { createClient } from "@/lib/supabase/server"

export type AmenityRow = {
  id: string
  name: string
  icon: string | null
}

export async function getAmenities(): Promise<AmenityRow[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("amenities")
    .select("id,name,icon")
    .order("name", { ascending: true })

  if (error) throw new Error(`Failed to load amenities: ${error.message}`)
  return data ?? []
}