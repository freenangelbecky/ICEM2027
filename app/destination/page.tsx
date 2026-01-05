// app/archives/page.tsx - VERSION AVEC CARROUSEL AGRANDI
"use client";
export const dynamic = "force-dynamic";

import { Card, CardContent } from "@/components/ui/card";
import { CarouselGallery } from "@/components/carousel-gallery";
import { HomeHeader } from "@/components/header";
import { HomeFooter } from "@/components/footer";
import { HeroSection } from "@/components/hero-section";
import { HomeNavbar } from "@/components/home-navbar";

const galleryFolderId = "18e_oEUAAXvIhsGJ3AqRksbB5uSdMJEen";

export default function ArchivesPage() {
  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{
        backgroundImage: "url('/banner3.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header */}
      <HomeHeader />

      {/* Hero Section */}
      <HeroSection />

      {/* Navbar interne */}
      <HomeNavbar />

      {/* Galerie d'images - HAUTEUR AGRANDIE */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto justify-center items-center flex flex-col">
          <Card id="gallerie" className="w-[700px] h-[400px] md:h-[400px] lg:h-[500px] hover:shadow-md transition-all duration-200 border-blue-100 hover:border-blue-300">
            <CardContent className="pt-6 pb-6">
              {/* Container avec hauteur fixe plus grande */}
              <div className="mx-auto justify-center items-center w-[600px] h-[300px] md:h-[300px] lg:h-[400px]">
                <CarouselGallery folderId={galleryFolderId} />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Bouton retour haut */}
      <a
        href="#header"
        className="fixed bottom-6 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
      >
        ↑
      </a>

      {/* Footer */}
      <HomeFooter />
    </div>
  );
}
