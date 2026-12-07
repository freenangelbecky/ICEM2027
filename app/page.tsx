"use client";
export const dynamic = "force-dynamic";

import { useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText, ChevronDown } from "lucide-react";
import Link from "next/link";
import { HomeHeader } from "@/components/header";
import { HomeNavbar } from "@/components/home-navbar";
import { HomeFooter } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { HeroSection } from "@/components/hero-section";

type CollapsibleProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
};

function CollapsibleSection({
  title,
  children,
  defaultOpen = false,
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-3 overflow-hidden rounded-md border border-brand-100 bg-white">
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
          open ? "max-h-[4000px]" : "max-h-0"
        }`}
      >
        <div className="border-t border-brand-100 px-4 py-4">{children}</div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const importantDates = [
    { date: "30 Janvier 2026", event: "Date limite de soumission des résumés" },
    { date: "05 Février 2026", event: "Notification d'acceptation" },
    {
      date: "15 Mars 2026",
      event: "Date limite de soumission des communications",
    },
    { date: "20 Mars 2026", event: "Notification d'acceptation" },
    { date: "25 Mars 2026", event: "Ouverture des inscriptions" },
    { date: "05 Avril 2026", event: "Date limite des inscriptions" },
  ];

  const invites = [
    {
      photo: "/pr_adel.png",
      nom: "Pr. Adel Ben Youssef",
      titre:
        "Professeur des universités en sciences économiques, Université Côte d'Azur, France",
    },
    {
      photo: "/pr_ftiti.png",
      nom: "Pr. Zied Ftiti ",
      titre:
        "Doyen associé de la recherche, EDC Paris Business School , Directeur du Centre de recherche (OCRE)",
    },
    {
      photo: "/pr_khalid.png",
      nom: "Pr. Khalid Kisswani",
      titre:
        "Directeur du Centre pour l'énergie durable et le développement économique (SEED), Université des sciences et technologies du Golfe, Koweït",
    },
    {
      photo: "/Mc_Hadj.png",
      nom: "Pr. Hadj Nekka",
      titre:
        'Rédacteur en chef de la Revue internationale des sciences de l\'organisation "RISO" ',
    },
  ];

  const inviteH = [
    {
      photo: "/pr_claude.png",
      nom: "Pr. Claude Berthomieu",
      titre: "Professeur Emérite, Université Côte d'Azur, France",
    },
  ];

  return (
    <div className="min-h-screen bg-mist">
      {/* Header */}
      <HomeHeader />

      {/* Hero Section */}
       <HeroSection />

      {/* Navbar interne */}
      <HomeNavbar />

      {/* Appel à Communication */}
      <section className="bg-mist px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <Card className="mb-4 border-brand-100 bg-white shadow-none" id="appel">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 font-display text-2xl font-bold text-brand-900 sm:text-3xl">
                <FileText className="h-6 w-6 text-river" aria-hidden />
                Appel à Communications
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Argumentaire */}
              <CollapsibleSection title="Argumentaire" defaultOpen={false}>
                <p className="text-gray-600 mb-6 text-justify">
                  Le développement durable se trouve aujourd'hui confronté à une
                  conjonction de crises sanitaires, géopolitiques, économiques
                  et climatiques qui mettent à rude épreuve les paradigmes
                  classiques du développement. La pandémie du COVID-19, les
                  tensions géopolitiques et les conflits récents ont non
                  seulement ralenti les progrès vers les Objectifs de
                  Développement Durable (ODD), mais ont également mis en
                  évidence l'insuffisance des modèles de développement linéaires
                  fondés sur une croissance économique continue et sur des
                  chaînes de production fragmentées. Dans ce contexte,
                  l'émergence de nouveaux modèles de développement durable
                  apparaît comme une réponse stratégique essentielle pour
                  renforcer la résilience des sociétés et accélérer les
                  transformations nécessaires à l'adaptation face aux crises
                  multiples. Ces modèles, inspirés de l'économie circulaire, de
                  l'innovation inclusive et de l'intégration de technologies
                  avancées, visent à dépasser les limites des approches
                  classiques en articulant de manière systémique les dimensions
                  économiques, sociales et environnementales. La révolution
                  numérique, et particulièrement l'Intelligence Artificielle
                  (IA), ouvre des perspectives inédites pour renforcer la
                  durabilité et la résilience des modèles de développement. En
                  effet, l'Intelligence Artificielle (IA) s'impose comme un
                  levier stratégique de transformation. En tant qu'outil d'aide
                  à la décision, d'optimisation des ressources et d'innovation
                  organisationnelle, l'IA ouvre de nouvelles perspectives pour
                  accompagner les transitions économiques, écologiques et
                  sociales. Néanmoins, l'intégration de l'intelligence
                  artificielle dans les nouveaux modèles de développement
                  durable soulève également des enjeux éthiques, sociaux et
                  économiques majeurs. L'IA doit être gouvernée par des
                  principes éthiques solides, afin de garantir que son
                  déploiement contribue à l'inclusion sociale et à la réduction
                  des inégalités.
                </p>
              </CollapsibleSection>

              {/* Objectif */}
              <CollapsibleSection title="Objectif" defaultOpen={false}>
                <p className="text-gray-600 mb-6 text-justify">
                  L'objectif de cette rencontre scientifique est de croiser les
                  regards en économie et en sciences de gestion afin
                  d'interroger les nouveaux modèles économiques et managériaux
                  capables d'intégrer la durabilité, la régénération et
                  l'intelligence artificielle dans une approche cohérente de la
                  performance globale — économique, sociale et environnementale
                  — en cohérence avec les Objectifs de Développement Durable
                  (ODD) des Nations Unies. Il s'agit notamment de dépasser les
                  approches fragmentées afin de proposer des cadres d'analyse et
                  d'action favorisant une transition soutenable et résiliente
                  face aux crises.
                </p>
              </CollapsibleSection>

              {/* Axes thématiques */}
              <CollapsibleSection
                    title="Axes thématiques"
                    defaultOpen={false}>
                    <p className="text-gray-600 mb-6 text-justify">
                      La priorité sera accordée aux contributions analysant les
                      modèles de développement durable confrontés aux crises, en
                      mettant en lumière le rôle de l'intelligence artificielle
                      comme levier d'adaptation et de transition. Nous
                      encourageons la soumission de travaux abordant, mais sans
                      se limiter, aux thèmes suivants :
                    </p>
                    <ul className="space-y-1 text-gray-600" id="axes">
                      {/* Axe 1 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 1 – Économie, durabilité et IA
                        </h5>
                        <ul>
                          <li>
                            • Economie régénérative et circulaire à l’ère du
                            numérique
                          </li>
                          <li>• IA et évaluation de la performance durable</li>
                          <li>
                            • Financement durable, économie verte et inclusion
                            financière
                          </li>
                          <li>
                            • Politiques publiques et gouvernance de la
                            durabilité
                          </li>
                        </ul>
                      </li>

                      {/* Axe 2 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 2 – Crises, résilience et développement durable
                        </h5>
                        <ul>
                          <li>
                            • Impact des crises sur les trajectoires de
                            développement durable
                          </li>
                          <li>
                            • Résilience des entreprises, des territoires et des
                            systèmes économiques
                          </li>
                          <li>
                            • Nouveaux modèles économiques durables face aux
                            crises
                          </li>
                        </ul>
                      </li>

                      {/* Axe 3 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 3 – Management, innovation, RSE et entrepreneuriat
                          durable
                        </h5>
                        <ul>
                          <li>
                            • Stratégies managériales et entrepreneuriales pour
                            des organisations durables et résilientes
                          </li>
                          <li>
                            • IA et transformation des pratiques de gouvernance
                            des entreprises et des startups
                          </li>
                          <li>
                            • Responsabilité sociétale, entrepreneuriat
                            responsable et performance globale
                          </li>
                          <li>
                            • Innovation durable, régénérative et frugale dans
                            l’entrepreneuriat vert et bleu
                          </li>
                          <li>
                            • Transformation numérique et digitalisation des
                            entreprises durables
                          </li>
                          <li>
                            • Digitalisation et performance organisationnelle
                            des projets entrepreneuriaux
                          </li>
                          <li>
                            • Retours d'expérience et cas pratiques
                            d’entrepreneuriat vert et bleu
                          </li>
                        </ul>
                      </li>
                      {/* Axe 4 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 4 – Marketing durable et comportement des
                          consommateurs
                        </h5>
                        <ul>
                          <li>
                            • Consommation responsable et éthique à l’ère des
                            données
                          </li>
                          <li>• Marque durable et communication verte</li>
                          <li>
                            • Influence de l’IA sur le comportement du
                            consommateur durable
                          </li>
                          <li>
                            • Stratégies de fidélisation et storytelling
                            environnemental
                          </li>
                        </ul>
                      </li>

                      {/* Axe 5 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 5 – IA, gouvernance et politiques publiques
                        </h5>
                        <ul>
                          <li>
                            •	IA et aide à la décision publique en situation de crise
                          </li>
                          <li>•	Régulation, gouvernance et cadres institutionnels de l’IA</li>
                          <li>
                            •	IA, transition écologique et politiques de développement durable
                          </li>
                          
                        </ul>
                      </li>
                      {/* Axe 6 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 6 – Gestion des ressources humaines et
                          transformation digitale
                        </h5>
                        <ul>
                          <li>
                            • GHRM (Green Human Resource Management) et
                            compétences vertes
                          </li>
                          <li>
                            • IA et évolution des métiers : vers une nouvelle
                            éthique du travail
                          </li>
                          <li>
                            • Bien-être, santé mentale et qualité de vie au
                            travail dans les organisations durables
                          </li>
                        </ul>
                      </li>

                      {/* Axe 7 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 7 – Logistique, innovation technologique et
                          territoires durables
                        </h5>
                        <ul>
                          <li>
                            • Logistique verte, économie circulaire et chaîne
                            d’approvisionnement durable
                          </li>
                          <li>• Smart cities et innovation territoriale</li>
                          <li>
                            • IA et optimisation énergétique des systèmes
                            logistiques
                          </li>
                          <li>• Mobilité durable et transport intelligent</li>
                          <li>• Localisation des ODD</li>
                        </ul>
                      </li>

                      {/* Axe 8 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 8 – Comptabilité durable et IA
                        </h5>
                        <ul>
                          <li>• Comptabilité et IA</li>
                          <li>• Comptabilité carbone et stratégie RSE</li>
                          <li>
                            • Outils numériques et innovation dans le pilotage
                            carbone
                          </li>
                        </ul>
                      </li>
                      {/* Axe 9 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 9 – Finance, durabilité et IA
                        </h5>
                        <ul>
                          <li>
                            • IA et finance verte : allocation intelligente des
                            capitaux
                          </li>
                          <li>
                            • Évaluation et gestion des risques financiers et
                            climatiques par l’IA
                          </li>
                          <li>
                            • IA, finance inclusive et accès au financement
                            durable
                          </li>
                          <li>
                            • Rôle de l’IA dans la prévention des crises
                            financières
                          </li>
                          <li>
                            • Gouvernance financière, éthique et régulation de
                            l’IA
                          </li>
                          <li>
                            • Performance financière et impact durable à l’ère
                            de l’IA
                          </li>
                        </ul>
                      </li>
                      {/* Axe 10 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 10 – Tourisme durable et IA
                        </h5>
                        <ul>
                          <li>
                            • IA et gestion durable des destinations
                            touristiques
                          </li>
                          <li>
                            • Régulation des flux touristiques et préservation
                            des territoires
                          </li>
                          <li>
                            • IA, transition écologique et innovation dans le
                            secteur touristique
                          </li>
                          <li>
                            • Smart destinations et gouvernance territoriale
                          </li>
                          <li>
                            • Expérience touristique responsable et
                            personnalisation des services
                          </li>
                          <li>
                            • Enjeux éthiques, sociaux et environnementaux de
                            l'IA appliquée au tourisme
                          </li>
                        </ul>
                      </li>

                      {/* Axe 11 */}
                      <li>
                        <h5 className="font-bold">
                          Axe 11 – Pédagogie, durabilité et innovation éducative
                        </h5>
                        <ul>
                          <li>
                            • Enseignement supérieur et intégration des ODD dans
                            les curricula
                          </li>
                          <li>
                            • Pédagogies actives et approche par compétences
                            pour la durabilité
                          </li>
                          <li>
                            • IA et apprentissage adaptatif : promesses et
                            limites
                          </li>
                          <li>
                            • Formation des formateurs et transformation des
                            pratiques éducatives
                          </li>
                          <li>
                            • Éducation à la durabilité, citoyenneté et éthique
                            numérique
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </CollapsibleSection>

              {/* Procédure de soumission */}
              <CollapsibleSection
                title="Procédure de soumission"
                defaultOpen={false}
              >
                <h4 className="font-semibold text-brand-900 mb-2" id="procedure">
                  Procédure de soumission :
                </h4>
                <p className="text-gray-600 mb-2">
                  Les résumés doivent contenir les éléments suivants :
                </p>
                <ul className="space-y-1 text-gray-600">
                  <li>
                    • La problématique, le cadre théorique, la méthodologie et
                    les principaux résultats (attendus).
                  </li>
                  <li>
                    • Le format de soumission des résumés doit respecter les
                    instructions suivantes : 250 mots maximum, Times New Roman
                    12, interligne simple
                  </li>
                  Les résumés et les communications intégrales (en français, en
                  anglais ou en arabe) doivent être soumis sur le site web du
                  colloque :{" "}
                  <span className="font-semibold text-brand-900 mb-2">
                    https://colloque3e2026.vercel.app
                  </span>
                </ul>
              </CollapsibleSection>

              {/* Publication des actes */}
              <CollapsibleSection
                title="Publication des actes"
                defaultOpen={false}
              >
                <h4 className="font-semibold text-brand-900 mb-2">
                  Publication des actes :
                </h4>
                <p className="text-gray-600 mb-2">
                  Une sélection des papiers sera publiée dans :
                </p>
                <ul className="space-y-1 text-gray-600">
                  <li>
                    •{" "}
                    <a href="https://www.mdpi.com/journal/sustainability">
                      <span className="italic text-brand-900">
                        Sustainability
                      </span>
                    </a>{" "}
                    (Scopus Q1)
                  </li>
                  <li>
                    •{" "}
                    <a href="https://www.tandfonline.com/toc/tsfi20/current">
                      <span className="italic text-brand-900">
                        Journal of Sustainable Finance & Investment
                      </span>
                    </a>{" "}
                    (Scopus Q1)
                  </li>
                  <li>
                    •{" "}
                    <a href="https://link.springer.com/journal/10018">
                      <span className="italic text-brand-900">
                        Environmental Economics and Policy Studies
                      </span>
                    </a>{" "}
                    (Scopus Q2)
                  </li>

                  <li>
                    •{" "}
                    <a href="https://www.journaleska.com/index.php/bmi/index">
                      <span className="italic text-brand-900">
                        Bankers, Markets and Investors
                      </span>
                    </a>{" "}
                    (FNEGE rang 4)
                  </li>
                  <li>
                    •{" "}
                    <span className="italic text-brand-900">
                      Ouvrage collectif
                    </span>
                  </li>
                </ul>
              </CollapsibleSection>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Dates Importantes */}
      <section className="bg-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h3
            className="mb-8 font-display text-3xl font-bold text-brand-900"
            id="dates"
          >
            Dates importantes
          </h3>
          <ol className="relative pl-8 sm:pl-10">
            <span
              aria-hidden
              className="absolute bottom-3 left-[7px] top-3 w-0.5 bg-gradient-to-b from-sun via-river to-brand-500"
            />
            {importantDates.map((item, index) => (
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

      {/* Bouton retour haut */}
      <ScrollToTop />

      {/* Invité d'honneur */}
      <section className="bg-mist px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h3
            className="mb-8 font-display text-3xl font-bold text-brand-900"
            id="invite"
          >
            Invité d'honneur
          </h3>
          {inviteH.map((i, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left"
            >
              <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full bg-brand-100 shadow-md ring-4 ring-white">
                <img
                  src={i.photo}
                  alt={i.nom}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-brand-900">
                  {i.nom}
                </p>
                <p className="mt-1 max-w-xl text-slate-600">{i.titre}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Keynote speakers */}
      <section className="bg-white px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h3
            className="mb-10 font-display text-3xl font-bold text-brand-900"
            id="invites"
          >
            Keynote speakers
          </h3>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {invites.map((invite, index) => (
              <div key={index} className="text-center">
                <div className="mx-auto mb-4 h-28 w-28 overflow-hidden rounded-full bg-brand-100 shadow-md ring-4 ring-brand-50">
                  <img
                    src={invite.photo}
                    alt={invite.nom}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="font-display text-lg font-bold text-brand-900">
                  {invite.nom}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {invite.titre}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <HomeFooter />
    </div>
  );
}