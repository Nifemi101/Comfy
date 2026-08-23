"use client"

import { useActionState } from "react"
import { updateHotelPolicies } from "@/lib/actions/hotel-settings"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { HotelSettingsRow } from "@/lib/data/hotel-settings"

export function HotelPoliciesForm({ settings }: { settings: HotelSettingsRow }) {
  const [state, formAction, isPending] = useActionState(updateHotelPolicies, undefined)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Policies</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cancellation_policy">Cancellation policy</Label>
            <Textarea
              id="cancellation_policy"
              name="cancellation_policy"
              rows={4}
              defaultValue={settings.cancellation_policy ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking_policy">Booking policy</Label>
            <Textarea
              id="booking_policy"
              name="booking_policy"
              rows={4}
              defaultValue={settings.booking_policy ?? ""}
            />
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          {state?.success && (
            <p className="text-sm text-emerald-600 dark:text-emerald-500">Saved.</p>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save policies"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}