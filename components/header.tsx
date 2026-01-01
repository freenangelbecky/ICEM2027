// components/home-header.tsx
"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"

export function HomeHeader() {
  return (
    <header id="header" className="bg-white shadow-sm border-b">
      <div className="mx-2 px-4 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Bloc logos + titre */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
            {/* Logos */}
            <Image
              src="/logo-univ.png"
              alt="Logo Univ Gabès"
              width={90}
              height={45}
              className="object-contain h-10 w-auto sm:h-14"
            />
            <Image
              src="/logo-isg.jpg"
              alt="Logo ISG Gabès"
              width={90}
              height={45}
              className="object-contain h-10 w-auto sm:h-14"
            />
            <Image
              src="/logo-3e.png"
              alt="Logo 3E"
              width={70}
              height={70}
              className="object-contain h-10 w-auto sm:h-16"
            />
          </div>

          <div className="sm:border-l sm:pl-4">
            <h1 className="text-base sm:text-lg md:text-2xl font-bold text-blue-900 text-center sm:text-left">
              Colloque International en Economie et Gestion
            </h1>
            <h3 className="text-sm sm:text-medium md:text-lg font-bold text-blue-900 text-center sm:text-left">
              3ème Edition
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
              Unité de Recherche 3E - ISG Gabès
            </p>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex justify-center sm:justify-end gap-2">
          <Link href="/auth/login">
            <Button variant="outline" className="text-xs sm:text-sm">
              Connexion
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button className="text-xs sm:text-sm">S&apos;inscrire</Button>
          </Link>
        </div>
      </div>
    </header>
  )
}