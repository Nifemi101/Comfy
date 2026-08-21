"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import { roomTypeSchema } from "@/lib/validations/room-type"
import { revalidatePath } from "next/cache"

export async function createRoomType(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) {
    return { error: "Not authorized." }
  }

  const parsed = roomTypeSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    base_price: formData.get("base_price"),
    capacity: formData.get("capacity"),
    bed_type: formData.get("bed_type"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("room_types").insert({
    hotel_id: context.hotel.id,
    name: parsed.data.name,
    description: parsed.data.description || null,
    base_price: parsed.data.base_price,
    capacity: parsed.data.capacity,
    bed_type: parsed.data.bed_type || null,
  })

  if (error) return { error: error.message }

  revalidatePath("/admin/rooms")
  return { success: true }
}