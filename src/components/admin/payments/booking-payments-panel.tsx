"use client"

import { useTransition } from "react"
import { refundPayment } from "@/lib/actions/payments"
import { RecordPaymentForm } from "./record-payment-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatCurrency, formatDateShort } from "@/lib/format"
import type { BookingPayment } from "@/lib/data/payments"

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  refunded: "Refunded",
  failed: "Failed",
}

export function BookingPaymentsPanel({
  bookingId,
  payments,
  totalPaid,
  totalAmount,
  currency,
}: {
  bookingId: string
  payments: BookingPayment[]
  totalPaid: number
  totalAmount: number
  currency: string
}) {
  const [isPending, startTransition] = useTransition()
  const balanceDue = Math.max(totalAmount - totalPaid, 0)

  function handleRefund(paymentId: string) {
    startTransition(async () => {
      await refundPayment(paymentId, bookingId)
    })
  }

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-sm font-medium">Payments</CardTitle>
        <RecordPaymentForm bookingId={bookingId} balanceDue={balanceDue} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Paid so far</span>
          <span className="font-medium tabular-nums">{formatCurrency(totalPaid, currency)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Balance due</span>
          <span className="font-medium tabular-nums">{formatCurrency(balanceDue, currency)}</span>
        </div>

        {payments.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No payments recorded yet.
          </p>
        ) : (
          <ul className="divide-y">
            {payments.map((p) => (
              // flex-col below sm:, row above it — same shape as the table→card
              // split on the other admin pages, just at component scale instead
              // of full-page scale. min-w-0 + break-words on the reference line
              // is the same fix as the layout.tsx flex-shrink bug: without it, a
              // long unbroken reference string (a transaction ID with no spaces)
              // can force this row wider than the screen with nowhere to wrap.
              <li
                key={p.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium tabular-nums">{formatCurrency(p.amount, currency)}</p>
                  <p className="text-xs break-words text-muted-foreground">
                    {p.method ?? "—"} · {formatDateShort(p.created_at.slice(0, 10))}
                    {p.reference ? ` · ${p.reference}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs text-muted-foreground">{STATUS_LABEL[p.status]}</span>
                  {p.status === "paid" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleRefund(p.id)}
                    >
                      Refund
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}