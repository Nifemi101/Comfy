import Image from "next/image"
import Link from "next/link"
import { RoomImagePlaceholder } from "@/components/public/room-image-placeholder"
import { formatCurrency } from "@/lib/format"
import type { PublicRoomType } from "@/lib/data/public"

export function RoomTypeCard({
  roomType,
  currency,
  priority = false,
}: {
  roomType: PublicRoomType
  currency: string
  priority?: boolean
}) {
  const cover = roomType.images.find((img) => img.is_cover) ?? roomType.images[0] ?? null

  return (
    <Link
      href={`/rooms/${roomType.id}`}
      className="group block outline-none"
      aria-label={`${roomType.name} — ${formatCurrency(roomType.base_price, currency)} per night`}
    >
      <div className="relative aspect-4/5 overflow-hidden bg-muted ring-1 ring-border ring-inset transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-foreground">
        {cover ? (
          <Image
            src={cover.url}
            alt={roomType.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
          />
        ) : (
          <RoomImagePlaceholder />
        )}
      </div>

      <div className="pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-xl leading-snug text-foreground">{roomType.name}</h3>
          <span className="shrink-0 text-sm text-foreground">
            {formatCurrency(roomType.base_price, currency)}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <span>
            {roomType.capacity} {roomType.capacity === 1 ? "Guest" : "Guests"}
          </span>
          {roomType.bed_type ? (
            <>
              <span aria-hidden>·</span>
              <span>{roomType.bed_type}</span>
            </>
          ) : null}
          <span aria-hidden>·</span>
          <span>Per night</span>
        </div>

        {roomType.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {roomType.description}
          </p>
        ) : null}

        <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground">
          <span className="border-b border-foreground/25 pb-1 transition-colors group-hover:border-foreground">
            View room
          </span>
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            &rarr;
          </span>
        </span>
      </div>
    </Link>
  )
}
