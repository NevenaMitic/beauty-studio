// app/(client)/booking/page.tsx
import BookingShell from "@/components/BookingShell"
import NewAppointment from "@/components/NewAppointment"

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ services?: string }>
}) {
  const { services } = await searchParams
  const serviceIds = services?.split(",").filter(Boolean).slice(0, 10) ?? []

  return (
    <BookingShell>
      <NewAppointment serviceIds={serviceIds} />
    </BookingShell>
  )
}