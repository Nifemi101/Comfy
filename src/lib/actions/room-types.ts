"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"
import { roomTypeSchema } from "@/lib/validations/room-type"
import { revalidatePath } from "next/cache"

const MIN_IMAGES = 3
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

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

  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0)

  if (files.length < MIN_IMAGES) {
    return { error: `Add at least ${MIN_IMAGES} photos of the room.` }
  }

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { error: "Only JPEG, PNG, or WebP images are allowed." }
    }
    if (file.size > MAX_FILE_SIZE) {
      return { error: "Each image must be under 5MB." }
    }
  }

  const supabase = await createClient()

  const { data: roomType, error: insertError } = await supabase
    .from("room_types")
    .insert({
      hotel_id: context.hotel.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      base_price: parsed.data.base_price,
      capacity: parsed.data.capacity,
      bed_type: parsed.data.bed_type || null,
    })
    .select("id")
    .single()

  if (insertError || !roomType) {
    return { error: insertError?.message ?? "Failed to create room type." }
  }

  const uploaded: { url: string; path: string }[] = []

  for (const file of files) {
    const ext = file.name.split(".").pop() ?? "jpg"
    const path = `${roomType.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from("room-images")
      .upload(path, file, { contentType: file.type })

    if (uploadError) continue // one bad file shouldn't sink the rest

    const { data: publicUrlData } = supabase.storage.from("room-images").getPublicUrl(path)
    uploaded.push({ url: publicUrlData.publicUrl, path })
  }

  if (uploaded.length < MIN_IMAGES) {
    // Not enough photos actually made it through — roll back rather than
    // leave a room type that breaks the "must have photos" rule.
    await supabase.storage.from("room-images").remove(uploaded.map((u) => u.path))
    await supabase.from("room_types").delete().eq("id", roomType.id)
    return { error: "Photo upload failed. Please try creating the room type again." }
  }

  const { error: imagesError } = await supabase.from("room_images").insert(
    uploaded.map((img, i) => ({
      room_type_id: roomType.id,
      url: img.url,
      sort_order: i,
      is_cover: i === 0,
    }))
  )

  if (imagesError) {
    await supabase.from("room_types").delete().eq("id", roomType.id)
    return { error: "Failed to save photos. Please try again." }
  }

  revalidatePath("/admin/rooms")
  revalidatePath("/rooms")
  return { success: true }
}