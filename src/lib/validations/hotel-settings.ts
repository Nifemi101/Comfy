import { z } from "zod"

export const hotelProfileSchema = z.object({
  name: z.string().min(2, "Name is required").max(200),
  description: z.string().max(2000).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  country: z.string().max(100).optional().or(z.literal("")),
  phone: z.string().max(50).optional().or(z.literal("")),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  check_in_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  check_out_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
})

export const hotelRegionalSchema = z.object({
  currency: z
    .string()
    .length(3, "Use a 3-letter code (e.g. NGN)")
    .transform((v) => v.toUpperCase()),
  timezone: z.string().min(1, "Timezone is required"),
  tax_percentage: z.coerce.number().min(0).max(100),
  service_charge_percentage: z.coerce.number().min(0).max(100),
})

export const hotelPoliciesSchema = z.object({
  cancellation_policy: z.string().max(2000).optional().or(z.literal("")),
  booking_policy: z.string().max(2000).optional().or(z.literal("")),
})