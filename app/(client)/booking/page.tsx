import NewAppointment from "@/components/NewAppointment"

export default async function BookingPage({
  searchParams
}: {
  searchParams: Promise<{ services?: string }>
}) {
  const params = await searchParams
  const serviceIds = params.services?.split(",") || []

  return (
    <div className="relative min-h-screen p-4 xl:p-8 overflow-hidden">

      {/* BG */}
      <div className="absolute inset-0 bg-linear-to-br from-white via-gray-100 to-gray-200 dark:from-black dark:via-zinc-900 dark:to-black" />
      <div className="absolute -top-20 left-0 w-72 h-72 bg-pink-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-orange-500/20 blur-3xl rounded-full" />

      <div className="relative z-10">
        <NewAppointment serviceIds={serviceIds} />
      </div>
    </div>
  )
}