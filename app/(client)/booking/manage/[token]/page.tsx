// app/(client)/booking/manage/[token]/page.tsx
import type { Metadata } from "next"
import BookingShell from "@/components/BookingShell"
import ManageAppointment from "@/components/ManageAppoitment"
// Komponentu ManageAppointment pravimo iz PendingAppointments + EditAppointments


// Token ne sme da procuri preko pretraživača ni preko Referer zaglavlja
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