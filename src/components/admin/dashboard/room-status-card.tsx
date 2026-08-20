import Link from "next/link"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardData, RoomStatus } from "@/lib/data/dashboard"
import { EmptyState } from "./primitives"

const TILES: { key: RoomStatus; label: string }[] = [
  { key: "occupied", label: "Occupied" },
  { key: "available", label: "Available" },
  { key: "maintenance", label: "Maintenance" },
  { key: "out_of_order", label: "Out of order" },
]

export function RoomStatusCard({ rooms }: { rooms: DashboardData["rooms"] }) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Room status</CardTitle>
      </CardHeader>
      <CardContent>
        {rooms.total === 0 ? (
          <EmptyState>Add rooms to see their status here.</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TILES.map(({ key, label }) => (
              <Link
                key={key}
                href={`/admin/rooms?status=${key}`}
                className="rounded-xl px-3 py-3 transition-colors hover:bg-muted"
              >
                <p className="text-2xl font-semibold tracking-tight tabular-nums">
                  {rooms[key]}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
