"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { deleteAmenity } from "@/lib/actions/amenities"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/admin/dashboard/primitives"
import type { AmenityRow } from "@/lib/data/amenities"

export function AmenitiesList({ amenities }: { amenities: AmenityRow[] }) {
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAmenity(id)
    })
  }

  return (
    <Card>
      <CardContent>
        {amenities.length === 0 ? (
          <EmptyState>No amenities yet. Add the ones your rooms offer.</EmptyState>
        ) : (
          <ul className="divide-y">
            {amenities.map((amenity) => (
              <li key={amenity.id} className="flex items-center justify-between py-3">
                <span className="flex items-center gap-2 text-sm">
                  {amenity.icon ? <span aria-hidden>{amenity.icon}</span> : null}
                  {amenity.name}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isPending}
                  onClick={() => handleDelete(amenity.id)}
                  aria-label={`Delete ${amenity.name}`}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}