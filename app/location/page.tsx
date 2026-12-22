"use client"

import { Navbar } from "@/components/navbar"
import { LocationContent } from "@/components/location-content"
import { useI18n } from "@/lib/i18n"

export default function LocationPage() {
  const { t } = useI18n()
  return (
    <>
      <Navbar role="participant" />
      <div className="min-h-screen bg-mist">
        <header className="border-b bg-white">
          <div className="container mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-brand-900">{t("Localisation du Colloque")}</h1>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <LocationContent />
        </div>
      </div>
    </>
  )
}
