import ServicesTable from "@/components/admin/ServicesTable"
import { Separator } from "@/components/ui/separator"

function ServicesPage() {
    return (
        <div className="p-4 min-h-screen">
           <h1 className="text-2xl">Sve Usluge</h1>
            <Separator className="my-4" />
            <ServicesTable/>
        </div>

    )
}
export default ServicesPage