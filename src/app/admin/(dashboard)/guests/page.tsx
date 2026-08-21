import { Users } from "lucide-react"

import { GuestsList } from "@/components/admin/guests/guests-list"
import { Card, CardContent } from "@/components/ui/card"
import { getGuests } from "@/lib/data/guests"
import { parsePage } from "@/lib/data/bookings"
import { getAdminContext } from "@/lib/data/dashboard"

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function GuestsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [context, params] = await Promise.all([getAdminContext(), searchParams])
  if (!context?.isAdmin) return null

  const q = first(params.q)?.trim().slice(0, 100) || undefined
  const page = parsePage(first(params.page))

  const header = (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Guests</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Everyone who has booked at {context.hotel?.name ?? "your hotel"}.
      </p>
    </div>
  )

  if (!context.hotel) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Users className="size-6 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">No hotel set up yet</p>
              <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                Guests appear here automatically once bookings start coming in.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { rows, total } = await getGuests({ hotelId: context.hotel.id, q, page })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {header}
        <p className="text-sm text-muted-foreground tabular-nums">
          {total} {total === 1 ? "guest" : "guests"}
          {q ? ` matching "${q}"` : ""}
        </p>
      </div>

      <GuestsList rows={rows} total={total} q={q} page={page} currency={context.currency} />
    </div>
  )
}