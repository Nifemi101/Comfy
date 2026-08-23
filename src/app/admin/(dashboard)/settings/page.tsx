import { HotelProfileForm } from "@/components/admin/settings/hotel-profile-form"
import { HotelRegionalForm } from "@/components/admin/settings/hotel-regional-form"
import { HotelPoliciesForm } from "@/components/admin/settings/hotel-policies-form"
import { PasswordForm } from "@/components/admin/settings/password-form"
import { getAdminContext } from "@/lib/data/dashboard"
import { getHotelSettings } from "@/lib/data/hotel-settings"

export default async function SettingsPage() {
  const context = await getAdminContext()
  if (!context?.isAdmin) return null

  const data = context.hotel ? await getHotelSettings(context.hotel.id) : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hotel details, pricing, policies, and your account.
        </p>
      </div>

      {data ? (
        <>
          <HotelProfileForm profile={data.profile} />
          <HotelRegionalForm settings={data.settings} />
          <HotelPoliciesForm settings={data.settings} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No hotel set up yet.</p>
      )}

      <PasswordForm />
    </div>
  )
}