import { createClient as createSupabaseClient } from "@supabase/supabase-js"

// Service-role client — bypasses RLS entirely. Never import this into anything
// that runs in the browser. Only call createAdminClient() from inside a
// "use server" file, and only after every business-rule check has already run.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}