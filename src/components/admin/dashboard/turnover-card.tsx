import Link from "next/link"

import type { BookingRow } from "@/lib/data/dashboard"
import { formatClockTime } from "@/lib/format"
import { BookingStatusBadge, EmptyState, Section } from "./primitives"

export function TurnoverCard({
  title,
  rows,
  standardTime,
  emptyText,
}: {
  title: string
  rows: BookingRow[]
  standardTime: string | null
  emptyText: string
}) {
  return (
    <Section title={title} actionHref="/admin/bookings">
      {rows.length === 0 ? (
        <EmptyState>{emptyText}</EmptyState>
      ) : (
        <ul className="-mx-2">
          {rows.map((booking) => (
            <li key={booking.id}>
              <Link
                href={`/admin/bookings/${booking.id}`}
                className="flex items-start justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {booking.guest_name ?? "Unknown guest"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {booking.room_type_name ?? "—"}
                    {booking.room_number
                      ? ` · Room ${booking.room_number}`
                      : " · Unassigned"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {formatClockTime(standardTime)}
                  </span>
                  <BookingStatusBadge status={booking.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
