import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { RoomImagePlaceholder } from "@/components/public/room-image-placeholder"
import { RoomTypeCard } from "@/components/public/room-type-card"
import { getPublicHotel, getPublicRoomType, getPublicRoomTypes } from "@/lib/data/public"
import { formatCurrency } from "@/lib/format"

type RoomPageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: RoomPageProps): Promise<Metadata> {
  const { id } = await params
  const hotel = await getPublicHotel()
  if (!hotel) return { title: "Room · Comfy" }

  const room = await getPublicRoomType(hotel.id, id)
  if (!room) return { title: "Room · Comfy" }

  return {
    title: `${room.name} · Comfy`,
    description: room.description ?? `${room.name} at ${hotel.name}.`,
  }
}

export default async function RoomDetailPage({ params }: RoomPageProps) {
  const { id } = await params
  const hotel = await getPublicHotel()
  if (!hotel) notFound()

  const room = await getPublicRoomType(hotel.id, id)
  if (!room) notFound()

  const cover = room.images.find((img) => img.is_cover) ?? room.images[0] ?? null
  const gallery = room.images.filter((img) => img !== cover)
  const otherRooms = (await getPublicRoomTypes(hotel.id)).filter((rt) => rt.id !== room.id)

  return (
    <article className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <Link
        href="/rooms"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <span aria-hidden>&larr;</span>
        All rooms
      </Link>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div>
          <div className="relative aspect-4/3 overflow-hidden bg-muted ring-1 ring-border ring-inset">
            {cover ? (
              <Image
                src={cover.url}
                alt={room.name}
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            ) : (
              <RoomImagePlaceholder />
            )}
          </div>

          {gallery.length > 0 ? (
            <ul className="mt-3 grid grid-cols-3 gap-3">
              {gallery.map((img) => (
                <li
                  key={img.url}
                  className="relative aspect-4/3 overflow-hidden bg-muted ring-1 ring-border ring-inset"
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 19vw, 33vw"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-12 lg:self-start">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            {hotel.name}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.08] text-foreground sm:text-5xl">
            {room.name}
          </h1>

          <p className="mt-6 font-display text-3xl text-foreground">
            {formatCurrency(room.base_price, hotel.currency)}
            <span className="font-body text-sm text-muted-foreground"> / night</span>
          </p>

          {room.description ? (
            <p className="mt-6 leading-relaxed text-muted-foreground">{room.description}</p>
          ) : null}

          <dl className="mt-10 border-t border-border">
            <SpecRow
              label="Occupant"
              value={`${room.capacity} ${room.capacity === 1 ? "guest" : "guests"}`}
            />
            {room.bed_type ? <SpecRow label="Bed" value={room.bed_type} /> : null}
          </dl>

          <Link
            href={`/booking?room=${room.id}`}
            className="mt-8 flex w-full items-center justify-center bg-foreground py-4 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
          >
            Book now
          </Link>
        </div>
      </div>

      {otherRooms.length > 0 ? (
        <section className="mt-24 border-t border-border pt-12">
          <h2 className="font-display text-2xl text-foreground">Other rooms</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {otherRooms.map((roomType) => (
              <li key={roomType.id}>
                <RoomTypeCard roomType={roomType} currency={hotel.currency} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-border py-4">
      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{value}</dd>
    </div>
  )
}