import { CreditCard } from "lucide-react"

import { PaymentsList } from "@/components/admin/payments/payments-list"
import { Card, CardContent } from "@/components/ui/card"
import { getAdminContext } from "@/lib/data/dashboard"
import { getPayments } from "@/lib/data/payments"
import { parsePage } from "@/lib/data/bookings"
import { formatCurrencyCompact } from "@/lib/format"

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [context, params] = await Promise.all([getAdminContext(), searchParams])
  if (!context?.isAdmin) return null

  const page = parsePage(first(params.page))

  const header = (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Every payment recorded at {context.hotel?.name ?? "your hotel"}.
      </p>
    </div>
  )

  if (!context.hotel) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CreditCard className="size-6 text-muted-foreground" />
            <p className="font-medium">No hotel set up yet</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { rows, total, totalCollected } = await getPayments({ hotelId: context.hotel.id, page })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {header}
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatCurrencyCompact(totalCollected, context.currency)} collected all-time
        </p>
      </div>

      <PaymentsList rows={rows} total={total} page={page} currency={context.currency} />
    </div>
  )
}