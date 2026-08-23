import { z } from "zod"

export const paymentSchema = z.object({
  booking_id: z.string().uuid(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  method: z.string().min(1, "Select a payment method"),
  reference: z.string().max(200).optional().or(z.literal("")),
})