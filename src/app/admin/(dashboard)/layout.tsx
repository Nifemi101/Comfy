import { redirect } from "next/navigation"

import { AdminSidebar } from "@/components/admin/sidebar"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/actions/auth"
import { getAdminContext } from "@/lib/data/dashboard"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const context = await getAdminContext()

  if (!context) redirect("/admin/login")

  if (!context.isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">No admin access</h1>
          <p className="text-sm text-muted-foreground">
            {context.email} is signed in but is not an administrator of this
            hotel.
          </p>
        </div>
        <form action={logout}>
          <Button variant="outline" size="sm" type="submit">
            Sign out
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r bg-background">
        <div className="flex h-16 items-center border-b px-4">
          <span className="font-semibold">Comfy Admin</span>
        </div>
        <AdminSidebar />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b px-6">
          <span className="truncate text-sm text-muted-foreground">
            {context.hotel?.name ?? context.email}
          </span>
          <form action={logout}>
            <Button variant="outline" size="sm" type="submit">
              Sign out
            </Button>
          </form>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
