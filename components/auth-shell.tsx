// components/auth-shell.tsx
// Mise en page commune des pages d'authentification (connexion, inscription,
// confirmation e-mail…) : bandeau de la bannière + plaque posée dessus.
"use client"

import Link from "next/link"
import Image from "next/image"
import type { ReactNode } from "react"
import { useI18n } from "@/lib/i18n"
import { LanguageSwitcher } from "@/components/language-switcher"

export function AuthShell({
  children,
  width = "max-w-md",
}: {
  children: ReactNode
  width?: string
}) {
  const { t } = useI18n()
  return (
    <div className="min-h-screen bg-mist">
      <header className="relative h-44 overflow-hidden bg-brand-900 sm:h-56">
        <picture>
          <source media="(max-width: 767px)" srcSet="/banner-climat-md.webp" type="image/webp" />
          <source srcSet="/banner-climat.webp" type="image/webp" />
          <img
            src="/banner-climat.jpg"
            alt=""
            aria-hidden
            width={1677}
            height={938}
            className="h-full w-full object-cover object-[50%_40%]"
          />
        </picture>
        <div className="absolute inset-x-0 top-0 mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md bg-white/95 px-3 py-1.5 text-sm font-semibold text-brand-900 shadow-sm hover:bg-white"
          >
            <Image src="/logo-3e.png" alt="" width={32} height={32} className="h-8 w-auto object-contain" />
            <span className="font-display">{t("Retour au site du colloque")}</span>
          </Link>
          <LanguageSwitcher className="shadow-sm" />
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-transition-strip" />
      </header>

      <main className={`relative z-10 mx-auto -mt-14 w-full px-4 pb-12 ${width}`}>
        <div className="relative">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 z-10 h-1 rounded-t-lg bg-transition-strip"
          />
          {children}
        </div>
      </main>
    </div>
  )
}
