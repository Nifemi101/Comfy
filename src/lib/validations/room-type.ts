import { z } from "zod"

export const roomTypeSchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  description: z.string().max(1000).optional().or(z.literal("")),
  base_price: z.coerce.number().min(0, "Price must be 0 or more"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
  bed_type: z.string().max(100).optional().or(z.literal("")),
})