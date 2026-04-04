import PendingAppointments from "@/components/PendingAppointments"

export default async function Page({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <PendingAppointments id={id} />
}