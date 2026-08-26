import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { EmptyState } from "@/components/admin/dashboard/primitives"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PAYMENTS_PER_PAGE, type PaymentListRow } from "@/lib/data/payments"
import { bookingReference, formatCurrency, formatDateShort } from "@/lib/format"
import { cn } from "@/lib/utils"

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  refunded: "Refunded",
  failed: "Failed",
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

function Pagination({ page, total }: { page: number; total: number }) {
  const lastPage = Math.max(1, Math.ceil(total / PAYMENTS_PER_PAGE))
  if (lastPage === 1) return null

  const first = (page - 1) * PAYMENTS_PER_PAGE + 1
  const last = Math.min(page * PAYMENTS_PER_PAGE, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {first}–{last} of {total}
      </p>
      <div className="flex items-center gap-2">
        <PageLink
          href={page > 1 ? `/admin/payments?page=${page - 1}` : "/admin/payments"}
          disabled={page <= 1}
          label="Previous page"
        >
          <ChevronLeft />
          Previous
        </PageLink>
        <PageLink
          href={`/admin/payments?page=${page + 1}`}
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

function PaymentsTable({ rows, currency }: { rows: PaymentListRow[]; currency: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Date</th>
            <th className="pb-2 pr-4 font-medium">Booking</th>
            <th className="pb-2 pr-4 font-medium">Guest</th>
            <th className="pb-2 pr-4 font-medium">Method</th>
            <th className="pb-2 pr-4 text-right font-medium">Amount</th>
            <th className="pb-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((payment) => (
            <tr
              key={payment.id}
              className="border-b transition-colors last:border-0 hover:bg-muted/60"
            >
              <td className="py-2.5 pr-4 align-top tabular-nums text-muted-foreground">
                {formatDateShort(payment.created_at.slice(0, 10))}
              </td>
              <td className="py-2.5 pr-4 align-top">
                <Link
                  href={`/admin/bookings/${payment.booking_id}`}
                  className="font-medium tabular-nums underline-offset-4 hover:underline"
                >
                  {bookingReference(payment.booking_id)}
                </Link>
                <span className="block text-xs text-muted-foreground">
                  {payment.room_type_name ?? "—"}
                </span>
              </td>
              <td className="py-2.5 pr-4 align-top">{payment.guest_name ?? "Unknown guest"}</td>
              <td className="py-2.5 pr-4 align-top text-muted-foreground">
                {payment.method ?? "—"}
              </td>
              <td className="py-2.5 pr-4 text-right align-top tabular-nums">
                {formatCurrency(payment.amount, currency)}
              </td>
              <td className="py-2.5 align-top text-muted-foreground">
                {STATUS_LABEL[payment.status]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PaymentCard({ payment, currency }: { payment: PaymentListRow; currency: string }) {
  return (
    <Link
      href={`/admin/bookings/${payment.booking_id}`}
      className="block rounded-xl border p-4 transition-colors hover:bg-muted/60"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">{bookingReference(payment.booking_id)}</span>
        <span className="text-sm font-medium tabular-nums">
          {formatCurrency(payment.amount, currency)}
        </span>
      </div>

      <p className="mt-1 text-sm text-muted-foreground">
        {payment.guest_name ?? "Unknown guest"} · {payment.room_type_name ?? "—"}
      </p>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {formatDateShort(payment.created_at.slice(0, 10))} · {payment.method ?? "—"}
        </span>
        <span>{STATUS_LABEL[payment.status]}</span>
      </div>
    </Link>
  )
}

export function PaymentsList({
  rows,
  total,
  page,
  currency,
}: {
  rows: PaymentListRow[]
  total: number
  page: number
  currency: string
}) {
  return (
    <div className="space-y-4">
      {rows.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState>No payments recorded yet.</EmptyState>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent>
              <PaymentsTable rows={rows} currency={currency} />
            </CardContent>
          </Card>

          <div className="space-y-3 md:hidden">
            {rows.map((payment) => (
              <PaymentCard key={payment.id} payment={payment} currency={currency} />
            ))}
          </div>
        </>
      )}

      <Pagination page={page} total={total} />
    </div>
  )
}