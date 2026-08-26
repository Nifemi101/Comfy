"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { PUBLIC_NAV } from "@/lib/nav"
import { cn } from "@/lib/utils"

export function MobileMenu({
  hotelName,
  // The sheet renders in a portal on <body>, outside the div that carries the
  // --font-fraunces/--font-instrument variables, so font-display and font-body
  // would resolve to nothing in here unless we re-apply them.
  fontClassName,
}: {
  hotelName: string
  fontClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon-lg" className="-mr-2 sm:hidden" />}
      >
        <Menu className="size-5" strokeWidth={1.5} />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>

      <SheetContent
        side="right"
        className={cn("bg-background font-body text-foreground", fontClassName)}
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="truncate pr-10 text-left font-display text-lg font-normal tracking-tight text-foreground">
            {hotelName}
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col px-6">
          {PUBLIC_NAV.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "border-b border-border/60 py-4 text-[15px] transition-colors last:border-b-0",
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-border p-6">
          <Link
            href="/rooms"
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-center bg-foreground px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
          >
            Book Now
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
