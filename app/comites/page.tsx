// app/comites/page.tsx
"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { HomeHeader } from "@/components/header";
import { HomeNavbar } from "@/components/home-navbar";
import { HomeFooter } from "@/components/footer";
import { HeroSection } from "@/components/hero-section";
import { useI18n } from "@/lib/i18n"

function splitIntoTwoColumns(items: readonly string[]) {
  const sorted = [...items].sort((a, b) => a.localeCompare(b, "fr"));
  const mid = Math.ceil(sorted.length / 2);
  return {
    col1: sorted.slice(0, mid),
    col2: sorted.slice(mid),
  };
}

export default function ComitesPage() {
  const { c } = useI18n()
  const scientifiqueColumns = splitIntoTwoColumns(c.comite_scientifique.membres);
  const organisColumns = splitIntoTwoColumns(c.comite_organisation.membres);

  return (
    <div className="min-h-screen bg-mist">
      <HomeHeader />
      <HeroSection compact />
      <HomeNavbar />

      <section id="scientifique" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <section>
            <Card className="border-0 shadow-2xl bg-gradient-to-br from-brand-50 via-white to-brand-50 hover:shadow-3xl transition-all duration-500">
              <CardHeader className="pb-8 pt-12">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-4 h-20 bg-gradient-to-b from-brand-600 to-brand-600 rounded-full shadow-lg" />
                  <div>
                    <h4 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-brand-600 via-brand-600 to-brand-600 bg-clip-text text-transparent mb-6">
                      {c.comite_scientifique.titre}
                    </h4>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    {scientifiqueColumns.col1.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-brand-100 hover:border-brand-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-brand-500 to-brand-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-brand-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    {scientifiqueColumns.col2.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-brand-100 hover:border-brand-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-brand-500 to-brand-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-brand-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <br />

          <section id="organisation">
            <Card className="border-0 mt-8 shadow-2xl bg-gradient-to-br from-green-50 via-white to-brand-50 hover:shadow-3xl transition-all duration-500">
              <CardHeader className="pb-8 pt-12">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-4 h-20 bg-gradient-to-b from-brand-600 to-brand-600 rounded-full shadow-lg" />
                  <div>
                    <h4 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-brand-600 via-brand-600 to-brand-600 bg-clip-text text-transparent mb-2">
                      {c.comite_organisation.titre}
                    </h4>
                    <p className="text-sm font-medium text-slate-600">
                      {c.comite_organisation.affiliation}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    {organisColumns.col1.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-brand-100 hover:border-brand-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-brand-500 to-brand-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-brand-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    {organisColumns.col2.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-brand-100 hover:border-brand-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-brand-500 to-brand-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-brand-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </section>

      <HomeFooter />
    </div>
  );
}
