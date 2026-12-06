import type { Metadata } from "next"
import BookingShell from "@/components/BookingShell"
import ManageAppointment from "@/components/ManageAppoitment"


export const metadata: Metadata = {
  title: "Moj termin",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  return (
    <BookingShell>
      <ManageAppointment token={token} />
    </BookingShell>
  )
}