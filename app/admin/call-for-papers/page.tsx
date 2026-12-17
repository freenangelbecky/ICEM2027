"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminNavbar } from "@/components/admin-navbar";
import { AppelCard, ImportantDatesCards } from "@/components/conference-sections";

export default function AdminCallForPapersPage() {
  return (
    <>
      <AdminNavbar />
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
              Soumettre mon résumé
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
