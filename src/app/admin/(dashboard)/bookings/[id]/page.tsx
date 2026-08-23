import { notFound } from "next/navigation"
import { getAdminContext } from "@/lib/data/dashboard"
import { getBookingById } from "@/lib/data/bookings"
import { getAvailableRoomsForType } from "@/lib/data/rooms"
import { getBookingPayments } from "@/lib/data/payments"
import { BookingDetail } from "@/components/admin/bookings/booking-detail"

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const context = await getAdminContext()
  if (!context?.isAdmin || !context.hotel) return null

  const booking = await getBookingById(context.hotel.id, id)
  if (!booking) notFound()

  const [availableRooms, { rows: payments, totalPaid }] = await Promise.all([
    booking.room_type
      ? getAvailableRoomsForType(context.hotel.id, booking.room_type.id)
      : Promise.resolve([]),
    getBookingPayments(booking.id),
  ])

  return (
    <BookingDetail
      booking={booking}
      availableRooms={availableRooms}
      payments={payments}
      totalPaid={totalPaid}
      currency={context.currency}
    />
  )
}