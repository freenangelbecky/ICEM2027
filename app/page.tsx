"use client";
export const dynamic = 'force-dynamic';

import { useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar, MapPin, FileText, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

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
    <div className="border rounded mb-4">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-2 text-left font-semibold text-blue-900"
        onClick={() => setOpen((o) => !o)}
      >
        <span>{title}</span>
        <span className="text-sm text-gray-500">{open ? "▲" : "▼"}</span>
      </button>

      <div
        className={`transition-[max-height] duration-300 overflow-hidden ${
          open ? "max-h-[4000px]" : "max-h-0"
        }`}
      >
        <div className="px-4 py-3">{children}</div>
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
      photo: "/pr_ragni.png",
      nom: "Pr. Ludovic Ragni",
      titre:
        "Professeur des universités en sciences économiques à l'Université Côte d'Azur\n Spécialiste de l'économie industrielle, de la gestion des organisations et de l'innovation",
    },
    {
      photo: "/pr_ftiti.png",
      nom: "Pr. Zied Ftiti ",
      titre:
        "Professeur au sein du département Finance EDC Paris Business School, Doyen associé de la recherche, Directeur du Centre de recherche (OCRE)",
    },
    {
      photo: "/pr_adel.png",
      nom: "Pr. Adel Ben Youssef",
      titre:
        "Professeur d'économie à l'Université Côte d'Azur, Membre du laboratoire de recherche GREDEG (CNR UMR 7321) du CNRS",
    },
  ];

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{
        backgroundImage: "url('/fond_banner.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header */}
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
                3ème Edition du Colloque International en Economie et Gestion
              </h1>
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

      {/* Hero Section */}
      <section className="py-10 sm:py-14 lg:py-20 px-4 bg-gradient-to-b from-black/40 to-black/10 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">
            Les Nouveaux Modèles De Développement Durable A L’épreuve Des Crises
            :{" "}
            <span className="block">
              L’Intelligence Artificielle, Un Levier D’adaptation Et De
              Transition
            </span>
          </h2>
          <p className="text-sm sm:text-lg lg:text-xl mb-6 sm:mb-8 max-w-3xl mx-auto">
            Rejoignez-nous pour deux journées d&apos;échanges scientifiques sur
            les enjeux économiques contemporains
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-6 mb-6 sm:mb-8 text-sm sm:text-lg font-bold">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>10-12 Avril 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Djerba, Tunisie</span>
            </div>
          </div>
          <Link href="/auth/login">
            <Button
              size="lg"
              className="bg-primary text-white hover:bg-primary/90 px-6 sm:px-8 text-sm sm:text-base"
            >
              Soumettre un résumé
            </Button>
          </Link>
        </div>
      </section>

      {/* Navbar interne */}
      <section className="bg-white border-b">
        <nav id="navbar" className="mt-2 py-3 px-2 sm:px-4 overflow-x-auto">
          <ul className="flex justify-center gap-4 sm:gap-6 text-xs sm:text-sm md:text-base text-green-600 font-medium whitespace-nowrap">
            <li>
              <a href="#appel" className="hover:text-blue-900">
                Appel à communications
              </a>
            </li>
            <li>
              <a href="#axes" className="hover:text-blue-900">
                Axes thématiques
              </a>
            </li>
            <li>
              <a href="#procedure" className="hover:text-blue-900">
                Procédure de soumission
              </a>
            </li>
            <li>
              <a href="#dates" className="hover:text-blue-900">
                Dates importantes
              </a>
            </li>
            <li>
              <a href="#invites" className="hover:text-blue-900">
                Keynote Speakers
              </a>
            </li>
          </ul>
        </nav>
      </section>

      {/* Appel à Communication */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto">
          <Card className="mb-8" id="appel">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Appel à Communications
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Argumentaire */}
              <CollapsibleSection title="Argumentaire" defaultOpen={false}>
                <p className="text-gray-600 mb-6 text-justify">
                  Le développement durable se trouve aujourd’hui à un carrefour
                  décisif, confronté à une conjonction de crises sanitaires,
                  géopolitiques, économiques et climatiques qui mettent à rude
                  épreuve les paradigmes classiques du développement. La
                  pandémie de COVID-19, les tensions géopolitiques et les
                  conflits récents ont non seulement ralenti les progrès vers
                  les Objectifs de développement durable (ODD), mais ont
                  également mis en évidence l’insuffisance des modèles de
                  développement linéaires fondés sur une croissance économique
                  continue et sur des chaînes de production fragmentées. Dans ce
                  contexte, l’émergence de nouveaux modèles de développement
                  durable apparaît comme une réponse stratégique essentielle
                  pour renforcer la résilience des sociétés et accélérer les
                  transformations nécessaires à l’adaptation face aux crises
                  multiples. Ces modèles, inspirés de l’économie circulaire, de
                  l’innovation inclusive et de l’intégration de technologies
                  avancées, visent à dépasser les limites des approches
                  classiques en articulant de manière systémique les dimensions
                  économiques, sociales et environnementales. La révolution
                  numérique, et particulièrement l’intelligence artificielle
                  (IA), ouvre des perspectives inédites pour renforcer la
                  durabilité et la résilience des modèles de développement. En
                  effet, l’intelligence artificielle (IA) s’impose comme un
                  levier stratégique de transformation. En tant qu’outil d’aide
                  à la décision, d’optimisation des ressources et d’innovation
                  organisationnelle, l’IA ouvre de nouvelles perspectives pour
                  accompagner les transitions économiques, écologiques et
                  sociales. Néanmoins, l’intégration de l’intelligence
                  artificielle dans les nouveaux modèles de développement
                  durable soulève également des enjeux éthiques, sociaux et
                  économiques majeurs. L’IA doit être gouvernée par des
                  principes éthiques solides, afin de garantir que son
                  déploiement contribue à l’inclusion sociale et à la réduction
                  des inégalités.
                </p>
              </CollapsibleSection>

              {/* Objectif */}
              <CollapsibleSection title="Objectif" defaultOpen={false}>
                <p className="text-gray-600 mb-6 text-justify">
                  L’objectif de cette rencontre scientifique est de croiser les
                  regards en économie et en sciences de gestion afin
                  d’interroger les nouveaux modèles économiques et managériaux
                  capables d’intégrer la durabilité, la régénération et
                  l’intelligence artificielle dans une approche cohérente de la
                  performance globale — économique, sociale et environnementale
                  — en cohérence avec les Objectifs de Développement Durable
                  (ODD) des Nations Unies. Il s’agit notamment de dépasser les
                  approches fragmentées afin de proposer des cadres d’analyse et
                  d’action favorisant une transition soutenable et résiliente
                  face aux crises.
                </p>
              </CollapsibleSection>

              {/* Axes thématiques */}
              <CollapsibleSection title="Axes thématiques" defaultOpen={false}>
                <p className="text-gray-600 mb-6 text-justify">
                  La priorité sera accordée aux contributions analysant les
                  modèles de développement durable confrontés aux crises, en
                  mettant en lumière le rôle de l’intelligence artificielle
                  comme levier d’adaptation et de transition. Nous encourageons
                  la soumission de travaux abordant, mais sans se limiter, aux
                  thèmes suivants :
                </p>
                <ul className="space-y-1 text-gray-600" id="axes">
                  {/* Axe 1 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 1 – Économie, durabilité et intelligence artificielle
                    </h5>
                    <ul>
                      <li>
                        • Modèles économiques régénératifs et circulaires à
                        l’ère du numérique
                      </li>
                      <li>• IA et évaluation de la performance durable</li>
                      <li>
                        • Financement durable, économie verte et inclusion
                        financière
                      </li>
                      <li>
                        • Politiques publiques et gouvernance de la durabilité
                      </li>
                    </ul>
                  </li>

                  {/* Axe 2 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 2 – IA, gouvernance et politiques publiques
                    </h5>
                    <ul>
                      <li>
                        • IA et aide à la décision publique en situation de
                        crise
                      </li>
                      <li>
                        • Régulation, gouvernance et cadres institutionnels de
                        l’IA
                      </li>
                      <li>
                        • IA, transition écologique et politiques de
                        développement durable
                      </li>
                    </ul>
                  </li>

                  {/* Axe 3 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 3 – Crises, résilience et développement durable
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
                        • Nouveaux modèles économiques durables en contexte de
                        crise
                      </li>
                    </ul>
                  </li>

                  {/* Axe 4 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 4 – Management, innovation, RSE et entrepreneuriat
                      durable
                    </h5>
                    <ul>
                      <li>
                        • Stratégies managériales et entrepreneuriales pour des
                        organisations durables et résilientes
                      </li>
                      <li>
                        • Intelligence artificielle et transformation des
                        pratiques de gouvernance des entreprises et des startups
                      </li>
                      <li>
                        • Responsabilité sociétale, entrepreneuriat responsable
                        et performance globale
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
                        • Digitalisation et performance organisationnelle des
                        projets entrepreneuriaux
                      </li>
                      <li>
                        • Retours d&apos;expérience et cas pratiques
                        d’entrepreneuriat vert et bleu
                      </li>
                    </ul>
                  </li>

                  {/* Axe 5 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 5 – Gestion des ressources humaines et transformation
                      digitale
                    </h5>
                    <ul>
                      <li>
                        • GHRM (Green Human Resource Management) et compétences
                        vertes
                      </li>
                      <li>
                        • IA et évolution des métiers : vers une nouvelle
                        éthique du travail
                      </li>
                      <li>
                        • Bien-être, santé mentale et qualité de vie au travail
                        dans les organisations durables
                      </li>
                      <li>
                        • Leadership responsable et inclusion dans l’ère
                        numérique
                      </li>
                    </ul>
                  </li>

                  {/* Axe 6 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 6 – Marketing durable et comportement des
                      consommateurs
                    </h5>
                    <ul>
                      <li>
                        • Consommation responsable et éthique à l’ère des
                        données
                      </li>
                      <li>• Marque durable et communication verte</li>
                      <li>
                        • Influence de l’IA sur le comportement du consommateur
                        durable
                      </li>
                      <li>
                        • Stratégies de fidélisation et storytelling
                        environnemental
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
                      Axe 8 – Comptabilité carbone et pilotage de la performance
                      environnementale
                    </h5>
                    <ul>
                      <li>• Mesure et reporting des émissions carbone</li>
                      <li>• Comptabilité carbone et stratégie RSE</li>
                      <li>
                        • Outils numériques et innovation dans le pilotage
                        carbone
                      </li>
                      <li>• Audit carbone et gouvernance</li>
                    </ul>
                  </li>

                  {/* Axe 9 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 9 – Tourisme durable et intelligence artificielle
                    </h5>
                    <ul>
                      <li>
                        • IA et gestion durable des destinations touristiques
                      </li>
                      <li>
                        • Régulation des flux touristiques et préservation des
                        territoires
                      </li>
                      <li>
                        • IA, transition écologique et innovation dans le
                        secteur touristique
                      </li>
                      <li>• Smart destinations et gouvernance territoriale</li>
                      <li>
                        • Expérience touristique responsable et personnalisation
                        des services
                      </li>
                      <li>
                        • Enjeux éthiques, sociaux et environnementaux de l’IA
                        appliquée au tourisme
                      </li>
                    </ul>
                  </li>

                  {/* Axe 10 */}
                  <li>
                    <h5 className="font-bold">
                      Axe 10 – Pédagogie, durabilité et innovation éducative
                    </h5>
                    <ul>
                      <li>
                        • Enseignement supérieur et intégration des ODD dans les
                        curricula
                      </li>
                      <li>
                        • Pédagogies actives et approche par compétences pour la
                        durabilité
                      </li>
                      <li>
                        • Intelligence artificielle et apprentissage adaptatif :
                        promesses et limites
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
                <h4 className="font-semibold text-blue-900 mb-2" id="procedure">
                  Procédure de soumission :
                </h4>
                <p className="text-gray-600 mb-2">
                  Les résumés doivent contenir les éléments suivants :
                </p>
                <ul className="space-y-1 text-gray-600">
                  <li>
                    • La problématique, le cadre théorique, la méthodologie, les
                    principaux résultats (attendus), les principales références
                    bibliographiques.
                  </li>
                  <li>
                    • Le format de soumission des résumés doit respecter les
                    instructions suivantes :
                    <ul>
                      <li>
                        &nbsp;&nbsp;&nbsp;- 500 mots maximum, Times New Roman
                        12, interligne simple
                      </li>
                      <li>
                        &nbsp;&nbsp;&nbsp;- Sur la première page figurent les
                        noms et qualités du ou des auteurs, l’adresse
                        électronique, le titre de la communication, et 4 à 5
                        mots-clés.
                      </li>
                    </ul>
                  </li>
                  <li>
                    • Les résumés et les communications intégrales (en français
                    ou en anglais ou en arabe) sont à adresser (sous format
                    Word) à :{" "}
                    <span className="font-semibold text-blue-900 mb-2">
                      3E.colloque2025@gmail.com
                    </span>
                  </li>
                </ul>
              </CollapsibleSection>

              {/* Publication des actes */}
              <CollapsibleSection
                title="Publication des actes"
                defaultOpen={false}
              >
                <h4 className="font-semibold text-blue-900 mb-2">
                  Publication des actes :
                </h4>
                <p className="text-gray-600 mb-2">
                  À la suite du colloque, les papiers retenus après évaluation
                  par un comité scientifique feront l’objet de publication dans
                  des journaux indexés.
                </p>
                <ul className="space-y-1 text-gray-600">
                  <li>
                    •{" "}
                    <span className="italic text-blue-900">
                      Bankers, Markets and Investors
                    </span>{" "}
                    classée au rang 4 dans le classement FNEGE.
                  </li>
                  <li>
                    •{" "}
                    <span className="italic text-blue-900">Sustainability</span>{" "}
                    classée Q1 dans Scopus.
                  </li>
                  <li>
                    •{" "}
                    <span className="italic text-blue-900">
                      Environmental Economics and Policy Studies
                    </span>{" "}
                    classée Q2 dans Scopus.
                  </li>
                </ul>
              </CollapsibleSection>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Dates Importantes */}
      <section className="py-10 sm:py-12 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h3
            className="text-xl sm:text-2xl font-bold text-center mb-6 sm:mb-8"
            id="dates"
          >
            Dates Importantes
          </h3>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {importantDates.map((item, index) => (
              <Card key={index} className="text-center">
                <CardHeader className="pb-2">
                  <Clock className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                  <CardTitle className="text-lg">{item.date}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{item.event}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bouton retour haut */}
      <a
        href="#header"
        className="fixed bottom-6 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
      >
        ↑
      </a>

      {/* Invités d'honneur */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8" id="invites">
            Keynote Speakers
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {invites.map((invite, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                    <img src={invite.photo} alt={invite.nom} />
                  </div>
                  <CardTitle className="text-center">{invite.nom}</CardTitle>
                  <CardDescription className="text-center whitespace-pre-line">
                    {invite.titre}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-8 px-4">
        <div className="container mx-auto text-center">
          <h4 className="text-lg font-semibold mb-4">Contacts</h4>
          <p>Dr. Ahlem Boubaker (boubakerahlem@yahoo.fr)</p>
          <p>Dr. Hajer Najeh (hajernajeh@yahoo.fr)</p>
          <p className="mt-4 text-gray-300">
            © 2026 Economie Entreprise Environnement (3E)
          </p>
        </div>
      </footer>
    </div>
  );
}
