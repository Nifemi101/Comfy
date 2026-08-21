"use client"

import { useActionState, useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { createAmenity } from "@/lib/actions/amenities"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function AmenityForm() {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(createAmenity, undefined)

  useEffect(() => {
    if (state?.success) setOpen(false)
  }, [state])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <Plus className="size-4" />
        Add amenity
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add amenity</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Free WiFi" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="icon">Icon (optional)</Label>
            <Input id="icon" name="icon" placeholder="📶" />
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : "Create amenity"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}