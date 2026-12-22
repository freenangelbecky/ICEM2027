// components/home-header.tsx
"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { useI18n } from "@/lib/i18n"
import { LanguageSwitcher } from "@/components/language-switcher"

export function HomeHeader() {
  const { t, c } = useI18n()
  return (
    <header id="header" className="bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:py-4 md:flex-row md:items-center md:justify-between">
        {/* Bloc logos + titre */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <Image
              src="/logo-univ.png"
              alt={t("Logo Univ Gabès")}
              width={90}
              height={45}
              className="h-10 w-auto object-contain sm:h-14"
            />
            <Image
              src="/logo-isg.jpg"
              alt={t("Logo ISG Gabès")}
              width={90}
              height={45}
              className="h-10 w-auto object-contain sm:h-14"
            />
            <Image
              src="/logo-3e.png"
              alt={t("Logo 3E")}
              width={70}
              height={70}
              className="h-10 w-auto object-contain sm:h-16"
            />
          </div>

          <div className="text-center sm:border-l sm:border-brand-100 sm:pl-5 sm:text-left">
            <h1 className="font-display text-base font-bold leading-tight text-brand-900 sm:text-lg md:text-2xl">
              {c.title}
            </h1>
            <p className="font-display text-sm font-semibold text-brand-600 md:text-lg">
              {c.shortName}
            </p>
            <p className="text-xs text-slate-600 sm:text-sm">
              {c.organisateurs[0]}
            </p>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex items-center justify-center gap-2 sm:justify-end">
          
          <Button
            asChild
            data-plain
            variant="outline"
            className="border border-brand-700 bg-white text-xs text-brand-800 hover:bg-brand-50 sm:text-sm"
          >
            <Link href="/auth/login">{t("Connexion")}</Link>
          </Button>
          <Button
            asChild
            data-plain
            className="bg-brand-700 text-xs text-white hover:bg-brand-800 sm:text-sm"
          >
            <Link href="/auth/register">{t("S'inscrire")}</Link>
          </Button>
          <LanguageSwitcher />
        </div>
      </div>

      {/* Filet : de la terre craquelée à la rivière et à la canopée */}
      <div aria-hidden className="h-1 bg-transition-strip" />
    </header>
  )
}
