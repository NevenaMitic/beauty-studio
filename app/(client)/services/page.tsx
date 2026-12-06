import ServicesPage from "@/components/ServicesPage"

type Props = {
  searchParams: Promise<{
    selected?: string
    category?: string
  }>
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams

  const selectedIds = params.selected
    ? params.selected.split(",").filter(Boolean)
    : []

  return (
    <ServicesPage
      initialSelectedIds={selectedIds}
      initialCategoryId={params.category ?? null}
    />
  )
}