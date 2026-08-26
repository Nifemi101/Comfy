import { createClient } from "@/lib/supabase/server"
import { AdminSidebar } from "@/components/admin/sidebar"
import { MobileNav } from "@/components/admin/mobile-nav"
import { logout } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="flex min-h-screen">
      <aside className="hidden shrink-0 flex-col border-r bg-background md:flex md:w-[72px] xl:w-64">
        <div className="flex h-16 items-center justify-center border-b px-4 xl:justify-start">
          <span className="hidden font-semibold xl:inline">Comfy Admin</span>
          <span className="font-semibold xl:hidden">C</span>
        </div>
        <AdminSidebar />
      </aside>

      {/* min-w-0 overrides flexbox's default min-width: auto on flex items —
          without it, this column refuses to shrink below its content's
          natural width and drags the whole page wider than the viewport
          instead of letting content wrap/scroll internally. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <MobileNav userEmail={user?.email ?? null} />
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user?.email}
            </span>
          </div>
          <form action={logout} className="hidden md:block">
            <Button variant="outline" size="sm" type="submit">
              Sign out
            </Button>
          </form>
        </header>

        <main className="min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">{children}</main>
      </div>
    </div>
  )
}