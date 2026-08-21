"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import { amenitySchema } from "@/lib/validations/amenity"
import { revalidatePath } from "next/cache"

export async function createAmenity(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin) return { error: "Not authorized." }

  const parsed = amenitySchema.safeParse({
    name: formData.get("name"),
    icon: formData.get("icon"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("amenities").insert({
    name: parsed.data.name,
    icon: parsed.data.icon || null,
  })

  if (error) {
    return {
      error:
        error.code === "23505"
          ? "An amenity with that name already exists."
          : error.message,
    }
  }

  revalidatePath("/admin/amenities")
  return { success: true }
}

export async function deleteAmenity(amenityId: string) {
  const context = await getAdminContext()
  if (!context?.isAdmin) return { error: "Not authorized." }

  const supabase = await createClient()
  const { error } = await supabase.from("amenities").delete().eq("id", amenityId)

  if (error) return { error: error.message }

  revalidatePath("/admin/amenities")
  return { success: true }
}