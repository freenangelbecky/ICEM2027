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
import { useI18n } from "@/lib/i18n"

type CollapsibleProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
};

type Edition = {
  year: string;
  title: string;
  proceedingsUrl?: string;
  galleryFolderId?: string;
  date?: string;
  location?: string;
};


const editions: Edition[] = [
  {
    year: "2026",
    title: "3ème édition : Les nouveaux modèles de développement durable à l'épreuve des crises : l'intelligence artificielle, levier d'adaptation et de transition 10,11 et 12 avril 2026, Djerba Tunisie",
    proceedingsUrl: "https://l.facebook.com/l.php?u=https%3A%2F%2Fopus4.kobv.de%2Fopus4-hof%2Ffrontdoor%2Findex%2Findex%2Fstart%2F3%2Frows%2F10%2Fsortfield%2Fscore%2Fsortorder%2Fdesc%2Fsearchtype%2Fsimple%2Fquery%2FPlenk%2FdocId%2F288%3Ffbclid%3DIwZXh0bgNhZW0CMTAAcGRvZgFicmlkETFpRG5yWHllWHJkNFNVZVdlc3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABH6mCi3AIAU94J6kHn8Y776bz5h8uMcnGBeZXZIJxZsIoadBEKhg09ltKtwAf_aem_Erv-kUe5kmEJEs_iS9T_hg&h=AUC2lySZodicEwc1487GxseF7f1BLrAbZF6yEeeemFtoursMNferc0OAb46lq2dypbX5DHST9R7hmufuDTynKMWd7fSwgm7Yk-0EFlk_fakIGanK1vIfpurvyJ82tkutxRcZcuVJklYWXA&__tn__=-UK-R&c[0]=AUCCuPr-S89qVEZUlhkiZ1sZ6yFJE4JBnSmjiUMFSjwIo4S52r6UXcNctJ475L6FnQCU2Qe6_P_SutcH46W52Gs8JMCI8eIzldgNjTD9z7SWI27k2M6_989baDV95f0VVkMvWnsVfM2dDSGFha24lp51U7VqeGW4J1iz3ucMgDFERWTNTuYDqyQPMTkSgFRmdDApk09Gxluwc0MmyBg-YrPYVOzV1mI",
    galleryFolderId: "12WWFVgvXhpP1LMdT_mIsFR7mXy_YGoT6",
  },
  {
    year: "2025",
    title: "2ème édition : L'excellence durable : enjeux économiques,  sociaux et environnementaux 12,13,14 avril 2025, Djerba Tunisie",
    proceedingsUrl: "https://openproceedings.org/html/pages/2024_edbt.html",
    galleryFolderId: "1ebnyW8QVGNIpA_q1HGDBCt91sjiH6K5E",
  },
  {
    year: "2024",
    title: "1ère édition : Crise et résilience : de la fragilité à l'agilité des pays et des organisations 3,4,5 novembre 2023, Djerba, Tunisie",
    proceedingsUrl: "https://openproceedings.org/html/pages/2023_edbt.html",
    galleryFolderId: "1WDUecdzHqDajWfGKogWxFX6_sMTo5KGJ",
  },
];

export default function ArchivesPage() {
  const { t } = useI18n()
  return (
    <div className="min-h-screen bg-mist">
      {/* Header */}
            <HomeHeader />

      {/* Hero Section */}
      <HeroSection compact />

      {/* Navbar interne - SIMPLIFIÉE */}
      <HomeNavbar />

      {/* ✅ GRILLE ÉDITIONS CORRIGÉE */}
      <section className="py-12 px-4 bg-white" id="editions">
        <div className="container mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle id="title" className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                
                {t("Toutes les Éditions")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* ✅ GRILLE avec .map() */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {editions.map((edition) => (
                  <Card
                    key={edition.year}
                    className="hover:shadow-md transition-all duration-200 border-brand-100 hover:border-brand-300"
                  >
                    <CardHeader className="pb-2 pt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-brand-900 px-2 py-1 bg-brand-100 rounded-full">
                          {edition.year}
                        </span>
                      </div>
                      <CardTitle className="text-sm font-bold text-gray-900 leading-tight line-clamp-2">
                        {t(edition.title)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 pb-3 space-y-2">
                      {edition.galleryFolderId ? (
                        <div className="h-[400px] w-full">
                          <CarouselGallery folderId={edition.galleryFolderId} />
                        </div>
                      ) : (
                        <div className="space-y-4 rounded-lg border border-brand-100 bg-brand-50 p-5">
                          <div className="flex items-start gap-3">
                            <Calendar aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                            <div>
                              <p className="text-sm font-semibold text-brand-900">{t("Dates")}</p>
                              <p className="text-sm text-gray-700">{edition.date ? t(edition.date) : null}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <MapPin aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                            <div>
                              <p className="text-sm font-semibold text-brand-900">{t("Lieu")}</p>
                              <p className="text-sm text-gray-700">{edition.location}</p>
                            </div>
                          </div>
                        </div>
                      )}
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
        className="fixed bottom-6 right-6 bg-brand-600 text-white p-3 rounded-full shadow-lg hover:bg-brand-700 transition-colors z-50"
      >
        ↑
      </a>

      {/* Footer */}
      <HomeFooter />
    </div>
  );
}
