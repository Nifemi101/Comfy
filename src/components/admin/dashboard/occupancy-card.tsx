import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPercent } from "@/lib/format"
import type { DashboardData, RoomStatus } from "@/lib/data/dashboard"
import { EmptyState } from "./primitives"

const SEGMENTS: { key: RoomStatus; label: string; className: string }[] = [
  { key: "occupied", label: "Occupied", className: "bg-foreground" },
  { key: "maintenance", label: "Maintenance", className: "bg-muted-foreground/55" },
  { key: "out_of_order", label: "Out of order", className: "bg-destructive/70" },
  { key: "available", label: "Available", className: "bg-muted-foreground/20" },
]

export function OccupancyCard({ rooms }: { rooms: DashboardData["rooms"] }) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Room occupancy</CardTitle>
      </CardHeader>
      <CardContent>
        {rooms.total === 0 ? (
          <EmptyState>No rooms configured yet.</EmptyState>
        ) : (
          <div className="space-y-5">
            <div className="text-center">
              <p className="text-4xl font-semibold tracking-tight tabular-nums">
                {formatPercent(rooms.occupancyPct, 0)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {rooms.occupied} of {rooms.total} rooms occupied
              </p>
            </div>

            <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
              {SEGMENTS.map(({ key, label, className }) =>
                rooms[key] > 0 ? (
                  <div
                    key={key}
                    className={className}
                    style={{ width: `${(rooms[key] / rooms.total) * 100}%` }}
                    title={`${label}: ${rooms[key]}`}
                  />
                ) : null
              )}
            </div>

            <ul className="space-y-2">
              {SEGMENTS.map(({ key, label, className }) => (
                <li key={key} className="flex items-center gap-2 text-sm">
                  <span className={`size-2 shrink-0 rounded-full ${className}`} />
                  <span className="text-muted-foreground">{label}</span>
                  <span className="ml-auto font-medium tabular-nums">
                    {rooms[key]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
