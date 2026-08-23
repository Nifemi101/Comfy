"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { createRoomType } from "@/lib/actions/room-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const MIN_IMAGES = 3

export function RoomTypeForm() {
  const [open, setOpen] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [state, formAction, isPending] = useActionState(createRoomType, undefined)

  useEffect(() => {
    if (state?.success) {
      setOpen(false)
      setFileError(null)
    }
  }, [state])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const count = fileInputRef.current?.files?.length ?? 0
    if (count < MIN_IMAGES) {
      e.preventDefault()
      setFileError(`Add at least ${MIN_IMAGES} photos (you've selected ${count}).`)
    } else {
      setFileError(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <Plus className="size-4" />
        Add room type
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add room type</DialogTitle>
        </DialogHeader>
        <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Deluxe King" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base_price">Price / night (₦)</Label>
              <Input id="base_price" name="base_price" type="number" min="0" step="1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input id="capacity" name="capacity" type="number" min="1" step="1" defaultValue={2} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bed_type">Bed type</Label>
            <Input id="bed_type" name="bed_type" placeholder="King Bed" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="images">Photos (minimum {MIN_IMAGES})</Label>
            <input
              ref={fileInputRef}
              id="images"
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              required
              className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
            />
            <p className="text-xs text-muted-foreground">
              Guests won't see this room type until it has at least {MIN_IMAGES} photos.
            </p>
          </div>
          {(fileError || state?.error) && (
            <p className="text-sm text-destructive">{fileError ?? state?.error}</p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating…" : "Create room type"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}