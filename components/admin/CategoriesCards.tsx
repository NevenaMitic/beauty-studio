"use client";

import React from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Category } from "@/types";

interface CategoriesCardsProps {
  categories: Category[];
}

const CategoriesCards: React.FC<CategoriesCardsProps> = ({ categories }) => {
  if (categories.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Trenutno nema kategorija.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {categories.map((category) => (
        <Card key={category.id} className="relative overflow-hidden group cursor-pointer p-0">
          
          {/* SLIKA */}
          {category.image && (
            <div className="relative w-full h-56">
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}

          {/* OVERLAY */}
          <div className="absolute bottom-0 w-full bg-linear-to-t from-black/90 to-transparent p-3 flex flex-col gap-2">
            <h3 className="font-semibold text-base">{category.name}</h3>
            {category.description && (
              <p className="text-xs line-clamp-2">{category.description}</p>
            )}
            <div className="flex gap-2 mt-1">
              <Button size="sm" variant="outline">
                Izmeni
              </Button>
              <Button size="sm" variant="destructive">
                Obriši
              </Button>
            </div>
          </div>

        </Card>
      ))}
    </div>
  );
};

export default CategoriesCards;

/* ------------------------
   SAMPLE DATA ZA TEST
-------------------------*/

export const sampleCategories: Category[] = [
  {
    id: "1",
    name: "Kosa",
    description: "Šišanje i stilizovanje kose za muškarce i žene",
    image: "https://images.unsplash.com/photo-1607779097040-26e80aa78e66",
  },
  {
    id: "2",
    name: "Nokti",
    description: "Njega noktiju i stopala",
    image: "https://images.unsplash.com/photo-1607779097040-26e80aa78e66",
  },
  {
    id: "3",
    name: "Masaža",
    description: "Opustite telo uz profesionalnu masažu",
    image: "https://images.unsplash.com/photo-1607779097040-26e80aa78e66",
  },
];