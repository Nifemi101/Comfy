import { AmenityForm } from "@/components/admin/amenities/amenity-form"
import { AmenitiesList } from "@/components/admin/amenities/amenities-list"
import { getAdminContext } from "@/lib/data/dashboard"
import { getAmenities } from "@/lib/data/amenities"

export default async function AmenitiesPage() {
  const context = await getAdminContext()
  if (!context?.isAdmin) return null

  const amenities = await getAmenities()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Amenities</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The master list of amenities you can assign to room types.
          </p>
        </div>
        <AmenityForm />
      </div>
      <AmenitiesList amenities={amenities} />
    </div>
  )
}