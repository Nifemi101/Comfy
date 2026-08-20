import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { DashboardData } from "@/lib/data/dashboard"
import { bookingReference, formatDateShort } from "@/lib/format"
import { EmptyState, Section } from "./primitives"

export function PendingBookings({
  pending,
}: {
  pending: DashboardData["pending"]
}) {
  if (pending.total === 0) {
    return (
      <Section title="Pending bookings">
        <EmptyState>Nothing waiting on your approval.</EmptyState>
      </Section>
    )
  }

  return (
    <Section title="Pending bookings" actionHref="/admin/bookings?status=pending">
      <div className="space-y-3">
        <p className="text-sm">
          <span className="font-medium">{pending.total}</span>{" "}
          {pending.total === 1 ? "booking requires" : "bookings require"} your
          attention
        </p>

        <ul className="-mx-2">
          {pending.rows.map((booking) => (
            <li key={booking.id}>
              <Link
                href={`/admin/bookings/${booking.id}`}
                className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm transition-colors hover:bg-muted"
              >
                <span className="shrink-0 font-medium tabular-nums">
                  {bookingReference(booking.id)}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">
                  {booking.guest_name ?? "Unknown guest"}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {formatDateShort(booking.check_in)} –{" "}
                  {formatDateShort(booking.check_out)}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/admin/bookings?status=pending"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
        >
          Review bookings
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </Section>
  )
}
