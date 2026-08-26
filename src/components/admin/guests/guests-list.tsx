import Link from "next/link"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import { EmptyState } from "@/components/admin/dashboard/primitives"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { GUESTS_PER_PAGE, type GuestListRow } from "@/lib/data/guests"
import { formatCurrency, formatDateShort } from "@/lib/format"
import { cn } from "@/lib/utils"

function hrefFor({ q, page }: { q?: string; page?: number }) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (page && page > 1) params.set("page", String(page))
  const query = params.toString()
  return query ? `/admin/guests?${query}` : "/admin/guests"
}

function SearchForm({ q }: { q?: string }) {
  return (
    <form action="/admin/guests" className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search guest name"
        aria-label="Search guests by name"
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

function Pagination({ q, page, total }: { q?: string; page: number; total: number }) {
  const lastPage = Math.max(1, Math.ceil(total / GUESTS_PER_PAGE))
  if (lastPage === 1) return null

  const first = (page - 1) * GUESTS_PER_PAGE + 1
  const last = Math.min(page * GUESTS_PER_PAGE, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {first}–{last} of {total}
      </p>
      <div className="flex items-center gap-2">
        <PageLink href={hrefFor({ q, page: page - 1 })} disabled={page <= 1} label="Previous page">
          <ChevronLeft />
          Previous
        </PageLink>
        <PageLink href={hrefFor({ q, page: page + 1 })} disabled={page >= lastPage} label="Next page">
          Next
          <ChevronRight />
        </PageLink>
      </div>
    </div>
  )
}

function GuestsTable({ rows, currency }: { rows: GuestListRow[]; currency: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Guest</th>
            <th className="pb-2 pr-4 font-medium">Contact</th>
            <th className="pb-2 pr-4 text-right font-medium">Bookings</th>
            <th className="pb-2 pr-4 text-right font-medium">Total spent</th>
            <th className="pb-2 font-medium">Last stay</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((guest) => (
            <tr key={guest.id} className="border-b transition-colors last:border-0 hover:bg-muted/60">
              <td className="py-2.5 pr-4 align-top font-medium">{guest.full_name}</td>
              <td className="py-2.5 pr-4 align-top">
                <span className="block">{guest.email}</span>
                {guest.phone ? (
                  <span className="block text-xs text-muted-foreground">{guest.phone}</span>
                ) : null}
              </td>
              <td className="py-2.5 pr-4 text-right align-top tabular-nums">
                {guest.bookings_count}
              </td>
              <td className="py-2.5 pr-4 text-right align-top tabular-nums">
                {formatCurrency(guest.total_spent, currency)}
              </td>
              <td className="py-2.5 align-top tabular-nums text-muted-foreground">
                {guest.last_stay ? formatDateShort(guest.last_stay) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function GuestCard({ guest, currency }: { guest: GuestListRow; currency: string }) {
  return (
    <div className="rounded-xl border p-4">
      <p className="font-medium">{guest.full_name}</p>
      <p className="mt-1 text-sm text-muted-foreground">{guest.email}</p>
      {guest.phone ? (
        <p className="text-xs text-muted-foreground">{guest.phone}</p>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>
          {guest.bookings_count} {guest.bookings_count === 1 ? "booking" : "bookings"}
        </span>
        <span>
          {guest.last_stay ? `Last stay ${formatDateShort(guest.last_stay)}` : "No stays yet"}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Total spent</span>
        <span className="text-sm font-medium tabular-nums">
          {formatCurrency(guest.total_spent, currency)}
        </span>
      </div>
    </div>
  )
}

export function GuestsList({
  rows,
  total,
  q,
  page,
  currency,
}: {
  rows: GuestListRow[]
  total: number
  q?: string
  page: number
  currency: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <SearchForm q={q} />
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState>
              {q ? (
                <>
                  No guests match "{q}".{" "}
                  <Link href="/admin/guests" className="underline underline-offset-4 hover:text-foreground">
                    Clear search
                  </Link>
                </>
              ) : (
                "No guests yet. They will appear here once bookings come in."
              )}
            </EmptyState>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent>
              <GuestsTable rows={rows} currency={currency} />
            </CardContent>
          </Card>

          <div className="space-y-3 md:hidden">
            {rows.map((guest) => (
              <GuestCard key={guest.id} guest={guest} currency={currency} />
            ))}
          </div>
        </>
      )}

      <Pagination q={q} page={page} total={total} />
    </div>
  )
}