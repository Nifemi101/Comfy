import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { badgeVariants } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type {
  BookingStatus,
  PaymentStatus,
  RoomStatus,
} from "@/lib/data/dashboard"

type BadgeVariant = "default" | "secondary" | "outline" | "destructive" | "ghost"

const BOOKING_STATUS: Record<
  BookingStatus,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "outline" },
  confirmed: { label: "Confirmed", variant: "secondary" },
  checked_in: { label: "Checked in", variant: "default" },
  checked_out: { label: "Checked out", variant: "ghost" },
  cancelled: { label: "Cancelled", variant: "destructive" },
}

const PAYMENT_STATUS: Record<
  PaymentStatus,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Unpaid", variant: "outline" },
  paid: { label: "Paid", variant: "secondary" },
  refunded: { label: "Refunded", variant: "ghost" },
  failed: { label: "Failed", variant: "destructive" },
}

const ROOM_STATUS: Record<RoomStatus, { label: string; variant: BadgeVariant }> =
  {
    available: { label: "Available", variant: "secondary" },
    occupied: { label: "Occupied", variant: "default" },
    maintenance: { label: "Maintenance", variant: "outline" },
    out_of_order: { label: "Out of order", variant: "destructive" },
  }

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { label, variant } = BOOKING_STATUS[status]
  return <span className={cn(badgeVariants({ variant }))}>{label}</span>
}

export function bookingStatusLabel(status: BookingStatus) {
  return BOOKING_STATUS[status].label
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { label, variant } = PAYMENT_STATUS[status]
  return <span className={cn(badgeVariants({ variant }))}>{label}</span>
}

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  const { label, variant } = ROOM_STATUS[status]
  return <span className={cn(badgeVariants({ variant }))}>{label}</span>
}

export function roomStatusLabel(status: RoomStatus) {
  return ROOM_STATUS[status].label
}

export function Section({
  title,
  actionHref,
  actionLabel = "View all",
  className,
  contentClassName,
  children,
}: {
  title: string
  actionHref?: string
  actionLabel?: string
  className?: string
  contentClassName?: string
  children: React.ReactNode
}) {
  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader className="items-center">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {actionHref ? (
          <Link
            href={actionHref}
            className="col-start-2 row-span-2 row-start-1 self-start justify-self-end inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {actionLabel}
            <ArrowRight className="size-3" />
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  )
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-8 text-center text-sm text-muted-foreground">{children}</p>
  )
}
