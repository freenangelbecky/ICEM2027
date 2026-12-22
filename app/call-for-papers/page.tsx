"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { AppelCard, ImportantDatesCards } from "@/components/conference-sections";
import { useI18n } from "@/lib/i18n"

export default function CallForPapersPage() {
  const { t } = useI18n()
  return (
    <>
      <Navbar role="participant" />
      <div className="min-h-screen bg-mist">
        <div className="container mx-auto px-4 py-8">
          <ImportantDatesCards />

          <section className="px-0 py-6 sm:px-4">
            <div className="container mx-auto">
              <AppelCard showSpeakers />
            </div>
          </section>

          <a
            href="#call"
            className="fixed bottom-6 right-6 z-50 rounded-full bg-brand-600 p-3 text-white shadow-lg transition-colors hover:bg-brand-700"
          >
            ↑
          </a>

          <Link href="/submit-abstract">
            <Button size="lg" className="w-full">
              
              {t("Soumettre mon résumé")}
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
