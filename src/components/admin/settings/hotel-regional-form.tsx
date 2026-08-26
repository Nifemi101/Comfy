"use client"

import { useActionState } from "react"
import { updateHotelRegional } from "@/lib/actions/hotel-settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { HotelSettingsRow } from "@/lib/data/hotel-settings"

export function HotelRegionalForm({ settings }: { settings: HotelSettingsRow }) {
  const [state, formAction, isPending] = useActionState(updateHotelRegional, undefined)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Regional &amp; pricing</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency code</Label>
              <Input id="currency" name="currency" defaultValue={settings.currency} maxLength={3} required />
              <p className="text-xs text-muted-foreground">3-letter ISO code, e.g. NGN, USD, GBP.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input id="timezone" name="timezone" defaultValue={settings.timezone} required />
              <p className="text-xs text-muted-foreground">IANA format, e.g. Africa/Lagos.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax_percentage">Tax (%)</Label>
              <Input
                id="tax_percentage"
                name="tax_percentage"
                type="number"
                min="0"
                max="100"
                step="0.1"
                defaultValue={settings.tax_percentage}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="service_charge_percentage">Service charge (%)</Label>
              <Input
                id="service_charge_percentage"
                name="service_charge_percentage"
                type="number"
                min="0"
                max="100"
                step="0.1"
                defaultValue={settings.service_charge_percentage}
                required
              />
            </div>
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          {state?.success && (
            <p className="text-sm text-emerald-600 dark:text-emerald-500">Saved.</p>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save regional settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}