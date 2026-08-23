"use client"

import { useActionState } from "react"
import { updateHotelProfile } from "@/lib/actions/hotel-settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { HotelProfile } from "@/lib/data/hotel-settings"

export function HotelProfileForm({ profile }: { profile: HotelProfile }) {
  const [state, formAction, isPending] = useActionState(updateHotelProfile, undefined)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Hotel profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Hotel name</Label>
              <Input id="name" name="name" defaultValue={profile.name} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={profile.description ?? ""}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" defaultValue={profile.address ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" defaultValue={profile.city ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input id="country" name="country" defaultValue={profile.country ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" defaultValue={profile.phone ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={profile.email ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="check_in_time">Check-in time</Label>
              {/* Postgres `time` comes back as "14:00:00" — trim to "14:00" for the input */}
              <Input
                id="check_in_time"
                name="check_in_time"
                type="time"
                defaultValue={profile.check_in_time.slice(0, 5)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="check_out_time">Check-out time</Label>
              <Input
                id="check_out_time"
                name="check_out_time"
                type="time"
                defaultValue={profile.check_out_time.slice(0, 5)}
                required
              />
            </div>
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          {state?.success && (
            <p className="text-sm text-emerald-600 dark:text-emerald-500">Saved.</p>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}