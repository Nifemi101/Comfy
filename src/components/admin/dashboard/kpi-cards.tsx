import { TrendingDown, TrendingUp } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { DashboardData } from "@/lib/data/dashboard"
import {
  formatCurrencyCompact,
  formatPercent,
  padCount,
} from "@/lib/format"

function KpiCard({
  label,
  value,
  hint,
  deltaPct,
}: {
  label: string
  value: string
  hint: string
  deltaPct?: number | null
}) {
  const rising = (deltaPct ?? 0) >= 0
  const TrendIcon = rising ? TrendingUp : TrendingDown

  return (
    <Card size="sm" className="gap-2">
      <CardContent className="space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        {deltaPct == null ? (
          <p className="text-xs text-muted-foreground">{hint}</p>
        ) : (
          <p className="flex items-center gap-1 text-xs">
            <TrendIcon
              className={cn(
                "size-3",
                rising ? "text-emerald-600 dark:text-emerald-500" : "text-destructive"
              )}
            />
            <span
              className={cn(
                "font-medium",
                rising ? "text-emerald-600 dark:text-emerald-500" : "text-destructive"
              )}
            >
              {rising ? "+" : ""}
              {formatPercent(deltaPct)}
            </span>
            <span className="text-muted-foreground">{hint}</span>
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export function KpiCards({
  data,
  currency,
}: {
  data: DashboardData
  currency: string
}) {
  const { revenue, rooms, arrivals, departures } = data

  const arrivalsPending = arrivals.filter((b) => b.status !== "checked_in").length
  const departuresPending = departures.filter((b) => b.status === "checked_in").length

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Revenue"
        value={formatCurrencyCompact(revenue.total, currency)}
        hint="this month"
        deltaPct={revenue.deltaPct}
      />
      <KpiCard
        label="Occupancy"
        value={rooms.total > 0 ? formatPercent(rooms.occupancyPct, 0) : "—"}
        hint={
          rooms.total > 0
            ? `${rooms.occupied} / ${rooms.total} rooms`
            : "No rooms configured"
        }
      />
      <KpiCard
        label="Check-ins"
        value={padCount(arrivals.length)}
        hint={
          arrivals.length > 0 ? `${arrivalsPending} pending` : "None scheduled today"
        }
      />
      <KpiCard
        label="Check-outs"
        value={padCount(departures.length)}
        hint={
          departures.length > 0
            ? `${departuresPending} pending`
            : "None scheduled today"
        }
      />
    </div>
  )
}
