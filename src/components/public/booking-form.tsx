"use client"

import { useActionState, useMemo, useState } from "react"
import { createBooking } from "@/lib/actions/public-booking"
import { formatCurrency, nightsBetween } from "@/lib/format"
import type { PublicRoomType } from "@/lib/data/public"

export function BookingForm({ room, currency }: { room: PublicRoomType; currency: string }) {
  const [state, formAction, isPending] = useActionState(createBooking, undefined)
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guestsCount, setGuestsCount] = useState(1)

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const nights = checkIn && checkOut ? Math.max(nightsBetween(checkIn, checkOut), 0) : 0
  const total = nights * room.base_price

  const inputClass =
    "h-11 w-full border border-border bg-transparent px-3 text-sm outline-none focus-visible:border-foreground"

  return (
    <form action={formAction} className="mt-12 space-y-10">
      <input type="hidden" name="room_type_id" value={room.id} />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Check-in">
          <input
            type="date"
            name="check_in"
            required
            min={today}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Check-out">
          <input
            type="date"
            name="check_out"
            required
            min={checkIn || today}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label={`Guests (up to ${room.capacity})`}>
          <input
            type="number"
            name="guests_count"
            required
            min={1}
            max={room.capacity}
            value={guestsCount}
            onChange={(e) => setGuestsCount(Number(e.target.value))}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="border-t border-border pt-8">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Your details
        </p>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <Field label="Full name">
            <input type="text" name="full_name" required className={inputClass} />
          </Field>
          <Field label="Email">
            <input type="email" name="email" required className={inputClass} />
          </Field>
          <Field label="Phone (optional)">
            <input type="tel" name="phone" className={inputClass} />
          </Field>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <div className="flex items-baseline justify-between border-b border-border py-3">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {room.name} · {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"}` : "—"}
          </span>
          <span className="font-display text-2xl text-foreground">
            {total > 0 ? formatCurrency(total, currency) : "—"}
          </span>
        </div>
        <p className="pt-3 text-xs text-muted-foreground">
          This confirms a booking request, not an immediate charge — the hotel will confirm
          availability and follow up on payment.
        </p>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-foreground py-4 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? "Submitting…" : "Request to book"}
      </button>
    </form>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}