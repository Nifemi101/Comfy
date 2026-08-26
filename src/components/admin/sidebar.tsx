"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  Users,
  CreditCard,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/rooms", label: "Rooms", icon: BedDouble },
  { href: "/admin/guests", label: "Guests", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

export function AdminSidebar({
  variant = "responsive",
  onNavigate,
}: {
  // "responsive": lives in the persistent <aside> — icon-only 768–1279px,
  // full labels at 1280px+. "full": always shows labels — used inside the
  // mobile Sheet, where the drawer's own width makes a rail pointless.
  variant?: "responsive" | "full"
  onNavigate?: () => void
}) {
  const pathname = usePathname()

  return (
    <TooltipProvider>
      <nav className="flex flex-col gap-1 p-4">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger
                render={
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      variant === "responsive" &&
                        "md:justify-center md:px-2 xl:justify-start xl:px-3",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  />
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className={variant === "responsive" ? "md:hidden xl:inline" : undefined}>
                  {item.label}
                </span>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className={variant === "responsive" ? "hidden md:block xl:hidden" : "hidden"}
              >
                {item.label}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </nav>
    </TooltipProvider>
  )
}