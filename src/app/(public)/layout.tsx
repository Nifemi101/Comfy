import Link from "next/link"
import { Fraunces, Instrument_Sans } from "next/font/google"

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

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${fraunces.variable} ${instrument.variable} bg-background font-body text-foreground`}>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-display text-xl tracking-tight">
            Comfy
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/rooms" className="text-muted-foreground transition-colors hover:text-foreground">
              Rooms
            </Link>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-24 border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Comfy Hotel
        </div>
      </footer>
    </div>
  )
}