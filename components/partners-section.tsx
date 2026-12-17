// components/partners-section.tsx
"use client"

import Image from "next/image"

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
          Partenaires &amp; Institutions
        </h3>
        <div className="grid grid-cols-2 items-center justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-5">
          {PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="flex h-24 w-full flex-col items-center justify-center rounded-lg border border-brand-100 bg-white p-3 text-center shadow-sm transition-shadow hover:shadow-md"
            >
              <Image
                src={partner.logo}
                alt={partner.name}
                width={140}
                height={64}
                className="max-h-12 w-auto object-contain"
              />
              <span className="mt-1.5 line-clamp-1 text-[11px] font-medium text-slate-600">
                {partner.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
