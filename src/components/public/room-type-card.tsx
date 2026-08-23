import Image from "next/image"
import Link from "next/link"
import { formatCurrency } from "@/lib/format"
import type { PublicRoomType } from "@/lib/data/public"

export function RoomTypeCard({
  roomType,
  currency,
}: {
  roomType: PublicRoomType
  currency: string
}) {
  const cover = roomType.images.find((img) => img.is_cover) ?? roomType.images[0] ?? null

  return (
    <Link href={`/rooms/${roomType.id}`} className="group block">
      <div className="relative aspect-4/5 overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={cover.url}
            alt={roomType.name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Photo coming soon
          </div>
        )}

        <div className="absolute bottom-0 left-0 bg-foreground px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-background">
            {formatCurrency(roomType.base_price, currency)} / night
          </span>
        </div>
      </div>

      <div className="space-y-1 pt-5">
        <h3 className="font-display text-xl text-foreground">{roomType.name}</h3>
        {roomType.description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">{roomType.description}</p>
        ) : null}
        <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
          <span>
            {roomType.capacity} {roomType.capacity === 1 ? "Guest" : "Guests"}
          </span>
          {roomType.bed_type ? (
            <>
              <span aria-hidden>·</span>
              <span>{roomType.bed_type}</span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  )
}