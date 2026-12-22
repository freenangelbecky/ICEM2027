// components/partners-section.tsx
"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n"

const PARTNERS = [
  { name: "Université de Gabès", logo: "/logo-univ.png" },
  { name: "ISG Gabès", logo: "/logo-isg.jpg" },
  { name: "Unité de Recherche 3E", logo: "/logo-3e.png" },
  { name: "GREEN FOW", logo: "/partners/green-fow.png" },
  { name: "GABES ACTION", logo: "/partners/gabes-action.png" },
  { name: "GROUP CHAIBIAI TUNISIA", logo: "/partners/group-chaibiai.png" },
  { name: "LED", logo: "/partners/led.png" },
  { name: "FSEGSFAX", logo: "/partners/fsegsfax.png" },
  { name: "International Association for Regenerative Economics (IAREC)", logo: "/partners/iarec.png" },
  { name: "Oran Graduate School of Economics", logo: "/partners/oran-gse.png" },
  { name: "PRESTIGE", logo: "/partners/prestige.png" },
  { name: "EPHEC", logo: "/partners/ephec.png" },
  { name: "ISAEG", logo: "/partners/isaeg.png" },
  { name: "OMAN COLLEGE", logo: "/partners/oman-college.png" },
  { name: "CODECI", logo: "/partners/codeci.png" },
]

export function PartnersSection() {
  const { t } = useI18n()
  return (
    <section
      id="partenaires"
      aria-labelledby="partenaires-title"
      className="border-t border-brand-100 bg-mist px-4 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
  <h3
    id="partenaires-title"
    className="mb-8 text-center font-display text-2xl font-bold text-brand-900 sm:text-3xl"
  >
    
    {t("Partenaires & Institutions")}
  </h3>
  <div className="overflow-hidden rounded-xl border border-brand-100 bg-white p-4 shadow-sm sm:p-6">
    <Image
      src="/partners.jpeg"
      alt={t("Logos des partenaires et institutions d'ICEM 2027")}
      width={1400}
      height={500}
      className="h-auto w-full object-contain"
    />
  </div>
</div>
    </section>
  )
}
