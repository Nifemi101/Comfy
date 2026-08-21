import { RoomTypeForm } from "./room-type-form"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/admin/dashboard/primitives"
import { formatCurrency } from "@/lib/format"
import type { RoomTypeRow } from "@/lib/data/room-types"

export function RoomTypesList({
  roomTypes,
  currency,
}: {
  roomTypes: RoomTypeRow[]
  currency: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <RoomTypeForm />
      </div>
      <Card>
        <CardContent>
          {roomTypes.length === 0 ? (
            <EmptyState>No room types yet. Create one to start adding rooms.</EmptyState>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {roomTypes.map((rt) => (
                <div key={rt.id} className="rounded-xl border p-4">
                  <p className="font-medium">{rt.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(rt.base_price, currency)} / night · {rt.capacity}{" "}
                    {rt.capacity === 1 ? "guest" : "guests"}
                  </p>
                  {rt.bed_type ? (
                    <p className="text-xs text-muted-foreground">{rt.bed_type}</p>
                  ) : null}
                  {rt.description ? (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {rt.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}