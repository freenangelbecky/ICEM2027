// components/hero-section.tsx
"use client"

import { Button } from "@/components/ui/button"
import { Calendar, MapPin } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  return (
    <section 
      className="py-10 sm:py-14 lg:py-20 px-4 bg-cover bg-center relative"
      style={{
        backgroundImage: "url('/banner3.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/10" />
      
      {/* Content */}
      <div className="max-w-6xl mx-auto text-center relative z-10 text-white">
        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">
          LES NOUVEAUX MODÈLES DE DÉVELOPPEMENT DURABLE À L’ÉPREUVE DES CRISES :{" "}
          <span className="block">
            L’INTELLIGENCE ARTIFICIELLE, UN LEVIER D’ADAPTATION ET DE TRANSITION
          </span>
        </h3>
        <p className="text-sm sm:text-lg lg:text-xl mb-6 sm:mb-8 max-w-3xl mx-auto">
          Rejoignez-nous pour deux journées d&apos;échanges scientifiques sur les enjeux sociaux, économiques et environnementaux contemporains
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-6 mb-6 sm:mb-8 text-sm sm:text-lg font-bold">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>10-12 Avril 2026</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Djerba, Tunisie</span>
          </div>
        </div>
        <Link href="/auth/login">
          <Button size="lg" className="bg-primary text-white hover:bg-primary/90 px-6 sm:px-8 text-sm sm:text-base">
            Soumettre un résumé
          </Button>
        </Link>
      </div>
    </section>
  )
}