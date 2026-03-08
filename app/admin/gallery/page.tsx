import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"

function GalleryPage() {
  return (
    <div className="space-y-6 p-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Galerija</h1>
        <p className="text-sm text-muted-foreground">
          Upravljajte slikama bannera i galerije salona.
        </p>
      </div>
      <Separator />

      {/* Banner */}
      <Card>
        <CardHeader>
          <CardTitle>Banner slika</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="relative h-48 w-full overflow-hidden rounded-xl border">
            <Image
              src="/placeholder.jpg"
              alt="Banner"
              fill
              className="object-cover"
            />
          </div>

          <Button className="gap-2">
            <Upload size={16} />
            Promeni banner
          </Button>
        </CardContent>
      </Card>
      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Kategorije</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">

          <div className="flex flex-wrap gap-3">

            <Button variant="outline">
              Kosa
            </Button>

            <Button variant="outline">
              Nokti
            </Button>

            <Button variant="outline">
              Šminka
            </Button>

            <Button variant="outline">
              Trepavice
            </Button>

          </div>

          <p className="text-sm text-muted-foreground">
            Izaberite kategoriju da biste dodali ili promenili slike.
          </p>

        </CardContent>
      </Card>

      {/* Gallery images */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Slike u galeriji</CardTitle>
           <Button className="gap-2">
            <Upload size={16} />
            Dodaj sliku
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="relative h-32 rounded-lg overflow-hidden border">
              <Image
                src="/placeholder.jpg"
                alt="Gallery"
                fill
                className="object-cover"
              />
            </div>

            <div className="relative h-32 rounded-lg overflow-hidden border">
              <Image
                src="/placeholder.jpg"
                alt="Gallery"
                fill
                className="object-cover"
              />
            </div>

            <div className="relative h-32 rounded-lg overflow-hidden border">
              <Image
                src="/placeholder.jpg"
                alt="Gallery"
                fill
                className="object-cover"
              />
            </div>
          </div>

        </CardContent>
      </Card>

    </div>
  )
}

export default GalleryPage