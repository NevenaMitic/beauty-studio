import ServicesPage from "@/components/ServicesPage"

type Props = {
  searchParams: Promise<{
    selected?: string
  }>
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams

  const selectedIds = params.selected
    ? params.selected.split(",")
    : []

  return <ServicesPage initialSelectedIds={selectedIds} />
}