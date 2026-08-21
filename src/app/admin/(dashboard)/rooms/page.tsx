import { BedDouble } from "lucide-react"

import { RoomsList } from "@/components/admin/rooms/rooms-list"
import { RoomTypesList } from "@/components/admin/rooms/room-types-list"
import { RoomForm } from "@/components/admin/rooms/room-form"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getAdminContext } from "@/lib/data/dashboard"
import { getRooms, parseRoomStatus } from "@/lib/data/rooms"
import { getRoomTypes } from "@/lib/data/room-types"

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [context, params] = await Promise.all([getAdminContext(), searchParams])
  if (!context?.isAdmin) return null

  const status = parseRoomStatus(first(params.status))

  const header = (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Rooms</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Room types and live status for every room at {context.hotel?.name ?? "your hotel"}.
      </p>
    </div>
  )

  if (!context.hotel) {
    return (
      <div className="space-y-6">
        {header}
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <BedDouble className="size-6 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">No hotel set up yet</p>
              <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                Create a hotel record before adding room types and the rooms that belong to them.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const [roomTypes, { rows, counts, total }] = await Promise.all([
    getRoomTypes(context.hotel.id),
    getRooms({ hotelId: context.hotel.id, status }),
  ])

  return (
    <div className="space-y-6">
      {header}

      <Tabs defaultValue="room-types">
        <TabsList>
          <TabsTrigger value="room-types">
            Room types <span className="ml-1 text-muted-foreground">{roomTypes.length}</span>
          </TabsTrigger>
          <TabsTrigger value="rooms">
            Rooms <span className="ml-1 text-muted-foreground">{total}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="room-types" className="mt-4">
          <RoomTypesList roomTypes={roomTypes} currency={context.currency} />
        </TabsContent>

        <TabsContent value="rooms" className="mt-4">
          <div className="space-y-4">
            <div className="flex justify-end">
              <RoomForm roomTypes={roomTypes} />
            </div>
            <RoomsList
              rows={rows}
              counts={counts}
              total={total}
              status={status}
              currency={context.currency}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}