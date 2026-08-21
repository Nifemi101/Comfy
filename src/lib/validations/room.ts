import { z } from "zod"

export const roomSchema = z.object({
  room_type_id: z.string().uuid("Select a room type"),
  room_number: z.string().min(1, "Room number is required").max(20),
  floor: z.coerce.number().int().optional(),
})