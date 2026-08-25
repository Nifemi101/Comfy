import { Fraunces, Instrument_Sans } from "next/font/google"
import { SiteFooter } from "@/components/public/site-footer"
import { SiteHeader } from "@/components/public/site-header"
import { getPublicHotel } from "@/lib/data/public"

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
})

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument",
})

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const hotel = await getPublicHotel()

  return (
    <div className={`${fraunces.variable} ${instrument.variable} flex min-h-full flex-col bg-background font-body text-foreground`}>
      <SiteHeader hotelName={hotel?.name ?? "Comfy"} />
      <main className="flex-1">{children}</main>
      <SiteFooter hotel={hotel} />
    </div>
  )
}
