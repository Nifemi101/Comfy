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
          <div className="grid grid-cols-4 gap-1 sm:gap-2">
            {TILES.map(({ key, label }) => (
              <Link
                key={key}
                href={`/admin/rooms?status=${key}`}
                className="rounded-xl px-2 py-2.5 text-center transition-colors hover:bg-muted sm:px-3 sm:py-3 sm:text-left"
              >
                <p className="text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">
                  {rooms[key]}
                </p>
                <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground sm:text-xs">
                  {label}
                </p>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}