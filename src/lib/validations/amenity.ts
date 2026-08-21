import { z } from "zod"

export const amenitySchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  icon: z.string().max(50).optional().or(z.literal("")),
})