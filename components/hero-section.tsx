// components/hero-section.tsx
"use client"

import { Button } from "@/components/ui/button"
import { Calendar, MapPin } from "lucide-react"
import Link from "next/link"

type HeroSectionProps = {
  /** Version réduite pour les pages secondaires (comités, archives, destination…) */
  compact?: boolean
}

export function HeroSection({ compact = false }: HeroSectionProps) {
  return (
    <section aria-labelledby="hero-title" className="bg-white pb-8 sm:pb-12">
      {/* Bannière : la sécheresse à gauche, l'avenir durable à droite */}
      <div
        className={`relative overflow-hidden bg-brand-900 ${
          compact
            ? "h-[160px] sm:h-[240px] lg:h-[300px]"
            : "h-[230px] sm:h-[380px] lg:h-[540px]"
        }`}
      >
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet="/banner-climat-md.webp"
            type="image/webp"
          />
          <source srcSet="/banner-climat.webp" type="image/webp" />
          <img
            src="/banner-climat.jpg"
            alt="Illustration : à gauche, une terre craquelée et une centrale qui fume ; à droite, une rivière, des éoliennes, des panneaux solaires, un train et une ville végétalisée."
            width={1677}
            height={938}
            fetchPriority="high"
            className="h-full w-full animate-settle object-cover object-[50%_42%] motion-reduce:animate-none"
          />
        </picture>
      </div>

      {/* Plaque de titre posée sur le bas de la bannière */}
      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:-mt-16 lg:-mt-24">
        <div className="overflow-hidden rounded-lg bg-white shadow-[0_24px_60px_-24px_rgba(7,59,45,0.55)]">
          <div aria-hidden className="h-1.5 bg-transition-strip" />
          <div
            className={
              compact
                ? "p-5 sm:p-7"
                : "grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-14 lg:p-10"
            }
          >
            <div>
              <h2
                id="hero-title"
                className={`font-display font-extrabold leading-[1.05] tracking-tight text-brand-900 text-balance ${
                  compact
                    ? "text-2xl sm:text-4xl"
                    : "text-3xl sm:text-5xl lg:text-6xl"
                }`}
              >
                Changement climatique et modèles durables
              </h2>
              {!compact && (
                <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
                  Rejoignez-nous pour deux journées d&apos;échanges scientifiques
                  sur les enjeux sociaux, économiques et environnementaux
                  contemporains
                </p>
              )}
            </div>

            {!compact && (
              <div className="flex flex-col gap-5 lg:items-end">
                <ul className="space-y-2 font-display text-lg font-semibold text-brand-900 lg:text-right">
                  <li className="flex items-center gap-2 lg:justify-end">
                    <Calendar className="h-5 w-5 text-river" aria-hidden />
                    <span>10-12 Avril 2026</span>
                  </li>
                  <li className="flex items-center gap-2 lg:justify-end">
                    <MapPin className="h-5 w-5 text-river" aria-hidden />
                    <span>Djerba, Tunisie</span>
                  </li>
                </ul>
                <Button
                  asChild
                  data-plain
                  size="lg"
                  className="bg-sun px-8 text-base font-semibold text-brand-950 hover:bg-[#ffb83f]"
                >
                  <Link href="/auth/login">Soumettre un résumé</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
