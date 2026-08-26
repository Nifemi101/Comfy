import { BedDouble } from "lucide-react"

import { KpiCards } from "@/components/admin/dashboard/kpi-cards"
import { OccupancyCard } from "@/components/admin/dashboard/occupancy-card"
import { PendingBookings } from "@/components/admin/dashboard/pending-bookings"
import { RecentBookings } from "@/components/admin/dashboard/recent-bookings"
import { RevenueChart } from "@/components/admin/dashboard/revenue-chart"
import { RoomStatusCard } from "@/components/admin/dashboard/room-status-card"
import { TurnoverCard } from "@/components/admin/dashboard/turnover-card"
import { Card, CardContent } from "@/components/ui/card"
import { getAdminContext, getDashboardData } from "@/lib/data/dashboard"
import { formatDateLong, greetingFor, todayInTimeZone } from "@/lib/format"

export default async function AdminDashboardPage() {
  const context = await getAdminContext()
  if (!context?.isAdmin) return null

  const firstName = context.fullName?.trim().split(/\s+/)[0]
  const greeting = greetingFor(context.timezone)
  const today = todayInTimeZone(context.timezone)

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {greeting}
          {firstName ? `, ${firstName}` : ""}. Here&rsquo;s what&rsquo;s
          happening at {context.hotel?.name ?? "your hotel"} today.
        </p>
      </div>
      <p className="text-sm text-muted-foreground tabular-nums">
        {formatDateLong(today)}
      </p>
    </div>
  )

  if (!context.hotel) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <BedDouble className="size-6 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">No hotel set up yet</p>
              <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                Create a hotel record and its settings to start tracking
                bookings, occupancy and revenue on this dashboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const data = await getDashboardData({ ...context, hotel: context.hotel })

  return (
    <div className="space-y-6">
      {header}

      <KpiCards data={data} currency={context.currency} />

      {/* xl:grid-cols-[2fr_1fr] keeps Revenue and Occupancy grouped as a pair
          at every width — 1 column (stacked) below 1280px, side by side above it. */}
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <RevenueChart series={data.revenueSeries} currency={context.currency} />
        <OccupancyCard rooms={data.rooms} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TurnoverCard
          title="Today’s check-ins"
          rows={data.arrivals}
          standardTime={data.checkInTime}
          emptyText="No arrivals scheduled for today."
        />
        <TurnoverCard
          title="Today’s check-outs"
          rows={data.departures}
          standardTime={data.checkOutTime}
          emptyText="No departures scheduled for today."
        />
      </div>

      <RecentBookings rows={data.recentBookings} currency={context.currency} />

      <div className="grid gap-4 md:grid-cols-2">
        <PendingBookings pending={data.pending} />
        <RoomStatusCard rooms={data.rooms} />
      </div>
    </div>
  )
}