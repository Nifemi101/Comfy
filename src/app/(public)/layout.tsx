import { SiteFooter } from "@/components/public/site-footer"
import { SiteHeader } from "@/components/public/site-header"
import { getPublicHotel } from "@/lib/data/public"
import { publicFontVars } from "@/lib/fonts"

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const hotel = await getPublicHotel()

  return (
    <div
      className={`${publicFontVars} flex min-h-full flex-col bg-background font-body text-foreground`}
    >
      <SiteHeader hotelName={hotel?.name ?? "Comfy"} />
      <main className="flex-1">{children}</main>
      <SiteFooter hotel={hotel} />
    </div>
  )
}
