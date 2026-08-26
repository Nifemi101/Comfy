import Link from "next/link"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import {
  BookingStatusBadge,
  EmptyState,
  PaymentStatusBadge,
  bookingStatusLabel,
} from "@/components/admin/dashboard/primitives"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  BOOKINGS_PER_PAGE,
  BOOKING_STATUSES,
  type BookingListRow,
} from "@/lib/data/bookings"
import type { BookingStatus } from "@/lib/data/dashboard"
import {
  bookingReference,
  formatCurrency,
  formatDateShort,
  nightsBetween,
} from "@/lib/format"
import { cn } from "@/lib/utils"

type Filters = {
  status?: BookingStatus
  q?: string
  page: number
}

function hrefFor({
  status,
  q,
  page,
}: {
  status?: string
  q?: string
  page?: number
}) {
  const params = new URLSearchParams()
  if (status) params.set("status", status)
  if (q) params.set("q", q)
  if (page && page > 1) params.set("page", String(page))
  const query = params.toString()
  return query ? `/admin/bookings?${query}` : "/admin/bookings"
}

function StatusTabs({ status, q }: { status?: BookingStatus; q?: string }) {
  const tabs: { key?: BookingStatus; label: string }[] = [
    { label: "All" },
    ...BOOKING_STATUSES.map((key) => ({ key, label: bookingStatusLabel(key) })),
  ]

  return (
    // flex-nowrap + overflow-x-auto instead of flex-wrap: with 6 tabs, wrapping
    // means an ugly two-line block on a 375px screen. A horizontal scroll strip
    // is the more familiar mobile pattern for this many filter chips.
    <nav
      aria-label="Filter bookings by status"
      className="flex flex-nowrap items-center gap-1 overflow-x-auto"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={hrefFor({ status: tab.key, q })}
          aria-current={tab.key === status ? "page" : undefined}
          className={cn(
            buttonVariants({
              variant: tab.key === status ? "secondary" : "ghost",
              size: "sm",
            }),
            "shrink-0 font-normal text-muted-foreground aria-[current]:font-medium aria-[current]:text-foreground"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

function SearchForm({ status, q }: { status?: BookingStatus; q?: string }) {
  return (
    <form action="/admin/bookings" className="relative w-full sm:w-64">
      {status ? <input type="hidden" name="status" value={status} /> : null}
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search guest name"
        aria-label="Search bookings by guest name"
        className="h-9 w-full rounded-4xl border border-input bg-input/30 pr-3 pl-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
    </form>
  )
}

function PageLink({
  href,
  disabled,
  label,
  children,
}: {
  href: string
  disabled: boolean
  label: string
  children: React.ReactNode
}) {
  const className = cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    disabled && "pointer-events-none opacity-50"
  )

  if (disabled) {
    return (
      <span className={className} aria-disabled="true">
        {children}
      </span>
    )
  }

  return (
    <Link href={href} className={className} aria-label={label}>
      {children}
    </Link>
  )
}

function Pagination({
  status,
  q,
  page,
  total,
}: Filters & { total: number }) {
  const lastPage = Math.max(1, Math.ceil(total / BOOKINGS_PER_PAGE))
  if (lastPage === 1) return null

  const first = (page - 1) * BOOKINGS_PER_PAGE + 1
  const last = Math.min(page * BOOKINGS_PER_PAGE, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {first}–{last} of {total}
      </p>
      <div className="flex items-center gap-2">
        <PageLink
          href={hrefFor({ status, q, page: page - 1 })}
          disabled={page <= 1}
          label="Previous page"
        >
          <ChevronLeft />
          Previous
        </PageLink>
        <PageLink
          href={hrefFor({ status, q, page: page + 1 })}
          disabled={page >= lastPage}
          label="Next page"
        >
          Next
          <ChevronRight />
        </PageLink>
      </div>
    </div>
  )
}

function BookingsTable({
  rows,
  currency,
}: {
  rows: BookingListRow[]
  currency: string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Booking</th>
            <th className="pb-2 pr-4 font-medium">Guest</th>
            <th className="pb-2 pr-4 font-medium">Room</th>
            <th className="pb-2 pr-4 font-medium">Stay</th>
            <th className="pb-2 pr-4 text-right font-medium">Amount</th>
            <th className="pb-2 pr-4 font-medium">Payment</th>
            <th className="pb-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((booking) => {
            const nights = nightsBetween(booking.check_in, booking.check_out)
            return (
              <tr
                key={booking.id}
                className="border-b transition-colors last:border-0 hover:bg-muted/60"
              >
                <td className="py-2.5 pr-4 align-top">
                  <Link
                    href={`/admin/bookings/${booking.id}`}
                    className="font-medium tabular-nums underline-offset-4 hover:underline"
                  >
                    {bookingReference(booking.id)}
                  </Link>
                </td>
                <td className="py-2.5 pr-4 align-top">
                  <span className="block">
                    {booking.guest_name ?? "Unknown guest"}
                  </span>
                  {booking.guest_email ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {booking.guest_email}
                    </span>
                  ) : null}
                </td>
                <td className="py-2.5 pr-4 align-top">
                  <span className="block">{booking.room_type_name ?? "—"}</span>
                  <span className="block text-xs text-muted-foreground">
                    {booking.room_number
                      ? `Room ${booking.room_number}`
                      : "Unassigned"}
                  </span>
                </td>
                <td className="py-2.5 pr-4 align-top">
                  <span className="block tabular-nums">
                    {formatDateShort(booking.check_in)} –{" "}
                    {formatDateShort(booking.check_out)}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {nights} {nights === 1 ? "night" : "nights"} ·{" "}
                    {booking.guests_count}{" "}
                    {booking.guests_count === 1 ? "guest" : "guests"}
                  </span>
                </td>
                <td className="py-2.5 pr-4 text-right align-top tabular-nums">
                  {formatCurrency(booking.total_amount, currency)}
                </td>
                <td className="py-2.5 pr-4 align-top">
                  <PaymentStatusBadge status={booking.payment_status} />
                </td>
                <td className="py-2.5 align-top">
                  <BookingStatusBadge status={booking.status} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function BookingCard({
  booking,
  currency,
}: {
  booking: BookingListRow
  currency: string
}) {
  const nights = nightsBetween(booking.check_in, booking.check_out)

  return (
    <Link
      href={`/admin/bookings/${booking.id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-muted/60"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">{bookingReference(booking.id)}</span>
        <PaymentStatusBadge status={booking.payment_status} />
      </div>

      <div className="mt-2 space-y-0.5">
        <p className="text-sm">{booking.guest_name ?? "Unknown guest"}</p>
        <p className="text-xs text-muted-foreground">
          {booking.room_type_name ?? "—"}
          {booking.room_number ? ` · Room ${booking.room_number}` : " · Unassigned"}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {formatDateShort(booking.check_in)} – {formatDateShort(booking.check_out)}
        </span>
        <span>
          {nights} {nights === 1 ? "night" : "nights"} · {booking.guests_count}{" "}
          {booking.guests_count === 1 ? "guest" : "guests"}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-sm font-medium tabular-nums">
          {formatCurrency(booking.total_amount, currency)}
        </span>
        <BookingStatusBadge status={booking.status} />
      </div>
    </Link>
  )
}

export function BookingsList({
  rows,
  total,
  status,
  q,
  page,
  currency,
}: Filters & { rows: BookingListRow[]; total: number; currency: string }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs status={status} q={q} />
        <SearchForm status={status} q={q} />
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState>
              {status || q ? (
                <>
                  No bookings match these filters.{" "}
                  <Link
                    href="/admin/bookings"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    Clear filters
                  </Link>
                </>
              ) : (
                "No bookings yet. They will appear here as guests reserve rooms."
              )}
            </EmptyState>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent>
              <BookingsTable rows={rows} currency={currency} />
            </CardContent>
          </Card>

          <div className="space-y-3 md:hidden">
            {rows.map((booking) => (
              <BookingCard key={booking.id} booking={booking} currency={currency} />
            ))}
          </div>
        </>
      )}

      <Pagination status={status} q={q} page={page} total={total} />
    </div>
  )
}
