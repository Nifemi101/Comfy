import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, formatCurrencyCompact, formatWeekdayShort } from "@/lib/format"
import { EmptyState } from "./primitives"

const WIDTH = 720
const HEIGHT = 240
const PAD = { top: 16, right: 14, bottom: 30, left: 62 }
const INNER_W = WIDTH - PAD.left - PAD.right
const INNER_H = HEIGHT - PAD.top - PAD.bottom

const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]

function niceStep(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const normalized = value / magnitude
  return (STEPS.find((step) => normalized <= step) ?? 10) * magnitude
}

function smoothPath(points: { x: number; y: number }[]) {
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const t = 0.18
    d += ` C ${p1.x + (p2.x - p0.x) * t} ${p1.y + (p2.y - p0.y) * t}, ${
      p2.x - (p3.x - p1.x) * t
    } ${p2.y - (p3.y - p1.y) * t}, ${p2.x} ${p2.y}`
  }
  return d
}

export function RevenueChart({
  series,
  currency,
}: {
  series: { date: string; total: number }[]
  currency: string
}) {
  const periodTotal = series.reduce((sum, point) => sum + point.total, 0)

  const step = niceStep(Math.max(...series.map((p) => p.total)) / 3 || 1)
  const top = step * 3

  const points = series.map((point, i) => ({
    x: PAD.left + (i / (series.length - 1)) * INNER_W,
    y: PAD.top + INNER_H * (1 - point.total / top),
  }))

  const baseline = PAD.top + INNER_H
  const line = smoothPath(points)
  const area = `${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`

  return (
    <Card className="gap-4">
      <CardHeader className="items-center">
        <CardTitle className="text-sm font-medium">Revenue overview</CardTitle>
        <span className="col-start-2 row-span-2 row-start-1 self-start justify-self-end text-xs text-muted-foreground">
          Last 7 days
        </span>
        <p className="text-xs text-muted-foreground">
          {formatCurrency(periodTotal, currency)} collected
        </p>
      </CardHeader>
      <CardContent>
        {periodTotal === 0 ? (
          <EmptyState>No payments recorded in the last 7 days.</EmptyState>
        ) : (
          // Fixed viewBox (720×240) means the chart's own geometry never
          // recalculates — this wrapper just controls how tall a box that
          // geometry gets scaled into. preserveAspectRatio="meet" (the SVG
          // default, set explicitly here) means it scales without distortion
          // and centers itself if the box's ratio doesn't exactly match 3:1.
          <div className="h-[280px] sm:h-[320px] lg:h-[360px]">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full"
              role="img"
              aria-label={`Revenue for the last 7 days, ${formatCurrency(periodTotal, currency)} total`}
            >
              <defs>
                <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0, 1, 2, 3].map((tick) => {
                const value = step * tick
                const y = PAD.top + INNER_H * (1 - tick / 3)
                return (
                  <g key={tick}>
                    <line
                      x1={PAD.left}
                      x2={WIDTH - PAD.right}
                      y1={y}
                      y2={y}
                      className="stroke-border"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-muted-foreground text-[11px] tabular-nums"
                    >
                      {formatCurrencyCompact(value, currency)}
                    </text>
                  </g>
                )
              })}

              <path d={area} fill="url(#revenue-fill)" />
              <path
                d={line}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((point, i) => (
                <circle
                  key={series[i].date}
                  cx={point.x}
                  cy={point.y}
                  r="3"
                  fill="var(--background)"
                  stroke="var(--primary)"
                  strokeWidth="2"
                />
              ))}

              {series.map((point, i) => (
                <text
                  key={point.date}
                  x={points[i].x}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[11px]"
                >
                  {formatWeekdayShort(point.date)}
                </text>
              ))}
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  )
}