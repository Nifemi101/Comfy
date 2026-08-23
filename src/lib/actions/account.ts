"use server"

import { createClient } from "@/lib/supabase/server"
import { getAdminContext } from "@/lib/data/dashboard"

export async function updatePassword(prevState: unknown, formData: FormData) {
  const context = await getAdminContext()
  if (!context?.isAdmin) return { error: "Not authorized." }

  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirm_password") as string

  if (!password || password.length < 8) {
    return { error: "Password must be at least 8 characters." }
  }
  if (password !== confirmPassword) {
    return { error: "Passwords don't match." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })

  if (error) return { error: error.message }
  return { success: true }
}