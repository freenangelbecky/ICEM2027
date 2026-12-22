// components/home-footer.tsx
"use client"

import { useI18n } from "@/lib/i18n"

export function HomeFooter() {
  const { c } = useI18n()
  return (
    <footer className="bg-brand-950 text-white">
      <div aria-hidden className="h-1.5 bg-transition-strip" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2">
        <div>
          <p className="font-display text-xl font-bold">
            {c.shortName} – {c.edition} – {c.title}
          </p>
          <p className="mt-1 text-brand-200">{c.theme}</p>
          <p className="mt-3 text-sm text-brand-200">
            {c.dates} · {c.lieuVille}
          </p>
          <p className="mt-4 text-sm text-brand-300">{c.organisePar}</p>
          {c.organisateurs.map((o) => (
            <p key={o} className="text-sm text-brand-300">
              {o}
            </p>
          ))}
        </div>
        <div className="text-sm sm:text-right">
          <p>{c.informations.texte}</p>
          <p className="mt-2 text-brand-200">{c.informations.facebook}</p>
          <p className="mt-1 text-brand-200">{c.informations.siteWeb}</p>
          <p className="mt-3">
            {c.informations.contactTitre} :{" "}
            <a
              href={`mailto:${c.informations.contactEmail}`}
              className="underline decoration-sun decoration-2 underline-offset-4 hover:text-sun"
            >
              {c.informations.contactEmail}
            </a>
          </p>
          <p className="mt-4 text-brand-300">
            © 2027 {c.shortName}. {c.organisateurs[0]} ({c.organisateurs[1]})
          </p>
        </div>
      </div>
    </footer>
  )
}
