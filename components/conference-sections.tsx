// components/conference-sections.tsx
// Blocs de contenu partagés (accueil, appel à communications participant et
// admin). Le texte vient de lib/conference-content.ts.
"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { conference as c } from "@/lib/conference-content";

function Collapsible({
  id,
  title,
  children,
  defaultOpen = false,
}: {
  id?: string;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div
      id={id}
      className="mb-3 overflow-hidden rounded-md border border-brand-100 bg-white"
    >
      <button
        type="button"
        data-plain
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 bg-white px-4 py-3 text-left font-display text-lg font-semibold text-brand-900 transition-colors hover:bg-brand-50"
        onClick={() => setOpen((o) => !o)}
      >
        <span>{title}</span>
        <ChevronDown
          aria-hidden
          className={`h-5 w-5 shrink-0 text-brand-600 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        aria-hidden={!open}
        className={`overflow-hidden transition-[max-height] duration-300 ${
          open ? "max-h-[8000px]" : "max-h-0"
        }`}
      >
        <div className="border-t border-brand-100 px-4 py-4">{children}</div>
      </div>
    </div>
  );
}

const Para = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 text-justify text-gray-600 last:mb-0">{children}</p>
);

const Bullets = ({ items }: { items: readonly string[] }) => (
  <ul className="mb-4 list-disc space-y-1 pl-6 text-gray-600 last:mb-0">
    {items.map((it, i) => (
      <li key={i}>{it}</li>
    ))}
  </ul>
);

const SubTitle = ({ children }: { children: ReactNode }) => (
  <h4 className="mb-2 mt-5 font-display font-semibold text-brand-900 first:mt-0">
    {children}
  </h4>
);

function Avatar({
  nom,
  size,
  photo,
}: {
  nom: string;
  size: string;
  photo?: string;
}) {
  const initiales = nom
    .replace(/^(Pr\.|Dr\.)\s*/i, "")
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  return (
    <div
      className={`${size} shrink-0 overflow-hidden rounded-full bg-brand-100 shadow-md ring-4 ring-white`}
    >
      {photo ? (
        <img src={photo} alt={nom} className="h-full w-full object-cover" />
      ) : (
        <div
          aria-label={nom}
          role="img"
          className="flex h-full w-full items-center justify-center bg-brand-700 font-display text-2xl font-bold text-white"
        >
          {initiales}
        </div>
      )}
    </div>
  );
}

export function SpeakersSections() {
  return (
    <>
      <section className="bg-mist px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h3
            id="invite"
            className="mb-8 font-display text-3xl font-bold text-brand-900"
          >
            {c.invites.honneur[0].role}
          </h3>
          <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
            {c.invites.honneur.map((h) => (
              <div
                key={h.nom}
                className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left"
              >
                <Avatar photo={h.photo} nom={h.nom} size="h-28 w-28" />
                <div>
                  <p className="font-display text-xl font-bold text-brand-900">
                    {h.nom}
                  </p>
                  {h.lignes.map((ligne, idx) => (
                    <p key={idx} className="text-sm text-slate-600">
                      {ligne}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h3
            id="invites"
            className="mb-10 font-display text-3xl font-bold text-brand-900"
          >
            {c.invites.keynotes[0].role}
          </h3>
          <div className="mx-auto grid max-w-4xl gap-10 sm:grid-cols-2">
            {c.invites.keynotes.map((k) => (
              <div key={k.nom} className="text-center">
                <div className="mx-auto mb-4 w-fit">
                  <Avatar photo={k.photo} nom={k.nom} size="h-28 w-28" />
                </div>
                <p className="font-display text-lg font-bold text-brand-900">
                  {k.nom}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {k.titre}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ImportantDates() {
  return (
    <section className="bg-white px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <h3
          id="dates"
          className="mb-8 font-display text-3xl font-bold text-brand-900"
        >
          {c.dates_importantes.titre}
        </h3>
        <ol className="relative pl-8 sm:pl-10">
          <span
            aria-hidden
            className="absolute bottom-3 left-[7px] top-3 w-0.5 bg-gradient-to-b from-sun via-river to-brand-500"
          />
          {c.dates_importantes.liste.map((item, index) => (
            <li
              key={index}
              className="relative grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6"
            >
              <span
                aria-hidden
                className="absolute -left-8 top-[22px] h-4 w-4 rounded-full border-2 border-brand-600 bg-white sm:-left-10"
              />
              <time className="font-display text-xl font-bold text-brand-900">
                {item.date}
              </time>
              <p className="text-slate-700 sm:pt-0.5">{item.event}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ImportantDatesCards() {
  return (
    <div className="mb-8 grid gap-6 md:grid-cols-3">
      {c.dates_importantes.liste.map((item, i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <CardTitle
              className="text-sm font-medium"
              id={i === 0 ? "call" : undefined}
            >
              {item.event}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{item.date}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AppelCard({
  showSpeakers = false,
  className = "mb-4",
}: {
  showSpeakers?: boolean;
  className?: string;
}) {
  return (
    <Card
      className={`${className} border-brand-100 bg-white shadow-none`}
      id="appel"
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-3 font-display text-2xl font-bold text-brand-900 sm:text-3xl">
          <FileText className="h-6 w-6 text-river" aria-hidden />
          {c.appelTitre}
        </CardTitle>
        <p className="font-display text-lg font-semibold text-brand-700">
          {c.shortName} — {c.edition} — {c.title}
        </p>
        <p className="text-sm font-medium text-slate-600">
          {c.dates} · {c.lieuVille}
        </p>
      </CardHeader>
      <CardContent>
        <Collapsible title={c.argumentaire.titre} defaultOpen>
          {c.argumentaire.paragraphes.map((p, i) => (
            <Para key={i}>{p}</Para>
          ))}
        </Collapsible>

        <Collapsible title={c.objectifs.titre}>
          {c.objectifs.intro.map((p, i) => (
            <Para key={i}>{p}</Para>
          ))}
          <Bullets items={c.objectifs.points} />
        </Collapsible>

        <Collapsible id="axes" title={c.axes.titre}>
          <Para>{c.axes.intro}</Para>
          {c.axes.liste.map((axe, i) => (
            <div key={i} className="mb-5">
              <h5 className="mb-2 font-bold text-brand-900">
                {axe.code} — {axe.titre}
              </h5>
              <Bullets items={axe.points} />
            </div>
          ))}
          <p className="font-semibold text-brand-900">{c.axes.note}</p>
        </Collapsible>

        {showSpeakers && (
          <Collapsible title="Invités d'honneur & Keynote speakers">
            {c.invites.honneur.map((h) => (
              <Para key={h.nom}>
                <strong className="text-brand-900">
                  {h.role} — {h.nom}
                </strong>{" "}
                : {h.lignes.join(", ")}
              </Para>
            ))}
            {c.invites.keynotes.map((k) => (
              <Para key={k.nom}>
                <strong className="text-brand-900">
                  {k.role} — {k.nom}
                </strong>{" "}
                : {k.titre}
              </Para>
            ))}
          </Collapsible>
        )}

        <Collapsible id="procedure" title={c.soumission.titre}>
          <Para>{c.soumission.intro}</Para>
          <Bullets items={c.soumission.types} />
          <Para>{c.soumission.resumeElements}</Para>
          <Para>{c.soumission.format}</Para>
          <Para>
            {c.soumission.plateformeTexte}{" "}
            <a
              href={c.soumission.siteWebSoumission}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              {c.soumission.siteWebSoumission}
            </a>
          </Para>
        </Collapsible>

        <Collapsible id="frais" title={c.frais_participation.titre}>
          <div className="mb-4 overflow-x-auto">
            <table className="w-full border-collapse border border-brand-100 text-left text-sm text-gray-700">
              <thead>
                <tr className="bg-brand-50 text-brand-900">
                  <th className="border border-brand-100 px-3 py-2">
                    Catégorie
                  </th>
                  <th className="border border-brand-100 px-3 py-2">
                    Frais pour résidents tunisiens (DT)
                  </th>
                  <th className="border border-brand-100 px-3 py-2">
                    Frais pour non-résidents (EUR)
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.frais_participation.lignes.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-brand-100 px-3 py-2 font-medium">
                      {row.categorie}
                    </td>
                    <td className="border border-brand-100 px-3 py-2">
                      {row.residentDT}
                    </td>
                    <td className="border border-brand-100 px-3 py-2">
                      {row.nonResidentEUR}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Bullets items={c.frais_participation.notes} />
        </Collapsible>

        <Collapsible title={c.publication.titre}>
          <Para>{c.publication.texte}</Para>
          <SubTitle>Revues partenaires</SubTitle>
          <Bullets items={c.publication.revues} />
        </Collapsible>

        <Collapsible title={c.informations.titre}>
          <Para>{c.informations.texte}</Para>
          <Bullets items={[c.informations.facebook, c.informations.siteWeb]} />
          <SubTitle>{c.informations.contactTitre}</SubTitle>
          <Para>
            <a
              href={`mailto:${c.informations.contactEmail}`}
              className="text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              {c.informations.contactEmail}
            </a>
          </Para>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
