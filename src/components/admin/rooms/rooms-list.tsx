import Link from "next/link"

import {
  EmptyState,
  roomStatusLabel,
} from "@/components/admin/dashboard/primitives"
import { RoomStatusSelect } from "./room-status-select"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { RoomStatus } from "@/lib/data/dashboard"
import { ROOM_STATUSES, type RoomListRow } from "@/lib/data/rooms"
import { formatCurrency, formatDateShort } from "@/lib/format"
import { cn } from "@/lib/utils"

function StatusTabs({
  status,
  counts,
  total,
}: {
  status?: RoomStatus
  counts: Record<RoomStatus, number>
  total: number
}) {
  const tabs: { key?: RoomStatus; label: string; count: number }[] = [
    { label: "All", count: total },
    ...ROOM_STATUSES.map((key) => ({
      key,
      label: roomStatusLabel(key),
      count: counts[key],
    })),
  ]

  return (
    // Same fix as the Bookings status tabs — 5 tabs with count badges will
    // wrap into a messy two-line block below ~400px. A horizontal scroll
    // strip keeps it one clean row at every width.
    <nav
      aria-label="Filter rooms by status"
      className="flex flex-nowrap items-center gap-1 overflow-x-auto"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.key ? `/admin/rooms?status=${tab.key}` : "/admin/rooms"}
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
          <span className="tabular-nums opacity-60">{tab.count}</span>
        </Link>
      ))}
    </nav>
  )
}

function RoomsTable({
  rows,
  currency,
}: {
  rows: RoomListRow[]
  currency: string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="pb-2 pr-4 font-medium">Room</th>
            <th className="pb-2 pr-4 font-medium">Type</th>
            <th className="pb-2 pr-4 font-medium">Floor</th>
            <th className="pb-2 pr-4 font-medium">Guest</th>
            <th className="pb-2 pr-4 text-right font-medium">Rate / night</th>
            <th className="pb-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((room) => (
            <tr
              key={room.id}
              className="border-b transition-colors last:border-0 hover:bg-muted/60"
            >
              <td className="py-2.5 pr-4 align-top font-medium tabular-nums">
                {room.room_number}
              </td>
              <td className="py-2.5 pr-4 align-top">
                <span className="block">{room.room_type_name ?? "—"}</span>
                <span className="block text-xs text-muted-foreground">
                  {[
                    room.bed_type,
                    room.capacity
                      ? `${room.capacity} ${room.capacity === 1 ? "guest" : "guests"}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </td>
              <td className="py-2.5 pr-4 align-top tabular-nums text-muted-foreground">
                {room.floor ?? "—"}
              </td>
              <td className="py-2.5 pr-4 align-top">
                {room.occupant ? (
                  <>
                    <Link
                      href={`/admin/bookings/${room.occupant.bookingId}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {room.occupant.guestName ?? "Unknown guest"}
                    </Link>
                    <span className="block text-xs tabular-nums text-muted-foreground">
                      Until {formatDateShort(room.occupant.checkOut)}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="py-2.5 pr-4 text-right align-top tabular-nums">
                {room.base_price === null
                  ? "—"
                  : formatCurrency(room.base_price, currency)}
              </td>
              <td className="py-2.5 align-top">
                <RoomStatusSelect roomId={room.id} status={room.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RoomCard({
  room,
  currency,
}: {
  room: RoomListRow
  currency: string
}) {
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">Room {room.room_number}</span>
        {/* The status select stays fully interactive on mobile — this isn't
            a read-only badge like Bookings' cards, changing status is the
            single most common action on this page. */}
        <RoomStatusSelect roomId={room.id} status={room.status} />
      </div>

      <div className="mt-2 space-y-0.5">
        <p className="text-sm">{room.room_type_name ?? "—"}</p>
        <p className="text-xs text-muted-foreground">
          {[
            room.bed_type,
            room.capacity
              ? `${room.capacity} ${room.capacity === 1 ? "guest" : "guests"}`
              : null,
            room.floor != null ? `Floor ${room.floor}` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {room.occupant ? (
        <p className="mt-3 text-xs text-muted-foreground">
          <Link
            href={`/admin/bookings/${room.occupant.bookingId}`}
            className="underline-offset-4 hover:underline"
          >
            {room.occupant.guestName ?? "Unknown guest"}
          </Link>{" "}
          · Until {formatDateShort(room.occupant.checkOut)}
        </p>
      ) : null}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Rate / night</span>
        <span className="text-sm font-medium tabular-nums">
          {room.base_price === null ? "—" : formatCurrency(room.base_price, currency)}
        </span>
      </div>
    </div>
  )
}

export function RoomsList({
  rows,
  counts,
  total,
  status,
  currency,
}: {
  rows: RoomListRow[]
  counts: Record<RoomStatus, number>
  total: number
  status?: RoomStatus
  currency: string
}) {
  return (
    <div className="space-y-4">
      <StatusTabs status={status} counts={counts} total={total} />

      {rows.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState>
              {status ? (
                <>
                  No rooms are marked "{roomStatusLabel(status)}".{" "}
                  <Link
                    href="/admin/rooms"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    Show all rooms
                  </Link>
                </>
              ) : (
                "No rooms yet. Add room types and rooms to start tracking availability."
              )}
            </EmptyState>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent>
              <RoomsTable rows={rows} currency={currency} />
            </CardContent>
          </Card>

          <div className="space-y-3 md:hidden">
            {rows.map((room) => (
              <RoomCard key={room.id} room={room} currency={currency} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}