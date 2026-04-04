"use client"

import Banner from "@/components/Banner"
import CategoriesPage from "./categories/page";
import AboutPage from "./about/page";
import ContactPage from "./contact/page";
import GalleryPage from "./gallery/page";

export default function Home() {

  return (
    <div className="min-h-screen scrollbar">
      <Banner />
      <CategoriesPage />
      <AboutPage />
      <GalleryPage />
      <ContactPage />
    </div>
  );
}
