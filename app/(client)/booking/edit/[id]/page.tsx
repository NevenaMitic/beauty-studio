import EditAppointment from "@/components/EditAppointments"

export default async function Page({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <EditAppointment id={id} />
}