// components/location-content.tsx
"use client"

import { MapPin, Mail } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"

export function LocationContent() {
  const { t, c } = useI18n()
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-river" aria-hidden />
              {c.lieuVille}
            </CardTitle>
            <CardDescription>
              {c.shortName} · {c.edition} · {c.dates}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">{c.organisateurs[0]}</p>
            <p className="text-gray-600">{c.organisateurs[1]}</p>
            <p className="text-gray-600">{c.informations.texte}</p>
            <p className="text-sm text-gray-600">{c.informations.facebook}</p>
            <p className="text-sm text-gray-600">{c.informations.siteWeb}</p>

            <div className="flex items-start gap-3">
              <Mail className="mt-1 h-5 w-5 text-brand-600" aria-hidden />
              <div>
                <p className="font-semibold">{c.informations.contactTitre}</p>
                <a
                  href={`mailto:${c.informations.contactEmail}`}
                  className="text-brand-600 hover:underline"
                >
                  {c.informations.contactEmail}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{t("Localisation sur la carte")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full overflow-hidden rounded-lg">
              <iframe
                title={t("Carte de Djerba")}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=10.65,33.65,11.15,33.95&layer=mapnik"
              ></iframe>
            </div>
            <br />
            <a
              href="https://www.openstreetmap.org/#map=10/33.80/10.90"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button>{t("Ouvrir dans OpenStreetMap")}</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
