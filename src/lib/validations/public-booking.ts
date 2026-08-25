import { z } from "zod"

export const publicBookingSchema = z.object({
  room_type_id: z.string().uuid(),
  check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a check-in date"),
  check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a check-out date"),
  guests_count: z.coerce.number().int().min(1, "At least 1 guest is required"),
  full_name: z.string().min(2, "Enter your full name").max(200),
  email: z.string().email("Enter a valid email"),
  phone: z.string().max(50).optional().or(z.literal("")),
})