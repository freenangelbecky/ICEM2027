// app/archives/page.tsx - VERSION CORRIGÉE COMPLÈTE
"use client";
export const dynamic = "force-dynamic";

import { useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar, MapPin, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { CarouselGallery } from "@/components/carousel-gallery"; // ✅ Nom corrigé
import { HomeHeader } from "@/components/header";
import { HomeFooter } from "@/components/footer";
import { HeroSection } from "@/components/hero-section";
import { HomeNavbar } from "@/components/home-navbar";

type CollapsibleProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
};



const editions = [
  {
    year: "2025",
    title: "2ème édition du colloque international en Économie et Gestion : L'excellence durable : enjeux économiques,  sociaux et environnementaux 12,13,14 avril 2025, Djerba Tunisie",
    proceedingsUrl: "https://openproceedings.org/html/pages/2024_edbt.html",
    galleryFolderId: "1uuraLrwSj86vmi48k-WONnnkUg1nBIdf",
  },
  {
    year: "2024",
    title: "1ère édition du colloque international en Économie et Gestion : Crise et résilience : de la fragilité à l'agilité des pays et des organisations 3,4,5 novembre 2023, Djerba, Tunisie",
    proceedingsUrl: "https://openproceedings.org/html/pages/2023_edbt.html",
    galleryFolderId: "1uuraLrwSj86vmi48k-WONnnkUg1nBIdf",
  },
];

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

      {/* Navbar interne - SIMPLIFIÉE */}
      <HomeNavbar />

      {/* ✅ GRILLE ÉDITIONS CORRIGÉE */}
      <section className="py-12 px-4 bg-white" id="editions">
        <div className="container mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Toutes les Éditions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* ✅ GRILLE avec .map() */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {editions.map((edition) => (
                  <Card
                    key={edition.year}
                    className="hover:shadow-md transition-all duration-200 border-blue-100 hover:border-blue-300"
                  >
                    <CardHeader className="pb-2 pt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-blue-900 px-2 py-1 bg-blue-100 rounded-full">
                          {edition.year}
                        </span>
                      </div>
                      <CardTitle className="text-sm font-bold text-gray-900 leading-tight line-clamp-2">
                        {edition.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 pb-3 space-y-2">
                      {/* ✅ Bouton CORRIGÉ - SANS asChild */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-9 text-xs border-blue-300 hover:bg-blue-50"
                        onClick={() =>
                          window.open(edition.proceedingsUrl, "_blank")
                        }
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Actes du colloque
                      </Button>

                      {/* ✅ Carrousel CORRIGÉ */}
                                    <div className="w-full h-[400px] md:h-[500px] lg:h-[600px]">
                                      <CarouselGallery folderId={edition.galleryFolderId} />
                                    </div>
                      
                    </CardContent>
                  </Card>
                ))}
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
