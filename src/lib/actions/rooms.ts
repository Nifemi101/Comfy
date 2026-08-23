"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import { roomSchema } from "@/lib/validations/room"
import { revalidatePath } from "next/cache"
import type { RoomStatus } from "@/lib/data/dashboard"

export async function createRoom(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) {
    return { error: "Not authorized." }
  }

  const parsed = roomSchema.safeParse({
    room_type_id: formData.get("room_type_id"),
    room_number: formData.get("room_number"),
    floor: formData.get("floor") || undefined,
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("rooms").insert({
    hotel_id: context.hotel.id,
    room_type_id: parsed.data.room_type_id,
    room_number: parsed.data.room_number,
    floor: parsed.data.floor ?? null,
  })

  if (error) {
    // 23505 = Postgres unique_violation — matches the unique(hotel_id, room_number)
    // constraint from the schema, so this is a specific, expected collision.
    return {
      error:
        error.code === "23505"
          ? "That room number already exists."
          : error.message,
    }
  }

  revalidatePath("/admin/rooms")
  return { success: true }
}

export async function updateRoomStatus(roomId: string, status: RoomStatus) {
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) {
    return { error: "Not authorized." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("rooms")
    .update({ status })
    .eq("id", roomId)
    .eq("hotel_id", context.hotel.id)

  if (error) return { error: error.message }

  revalidatePath("/admin/rooms")
  revalidatePath("/admin")
  return { success: true }
};