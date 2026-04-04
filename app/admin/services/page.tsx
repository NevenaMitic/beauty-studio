import ServicesTable from "@/components/admin/ServicesTable"
import { Separator } from "@/components/ui/separator"

export default function ServicesPage() {

  return (
    <div className="p-4 min-h-screen">

      <h1 className="text-2xl font-semibold">
        Sve usluge
      </h1>

      <Separator className="my-4" />

      <ServicesTable />

    </div>
  )
}