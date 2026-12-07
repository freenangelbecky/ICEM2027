"use client";

import { useState, useEffect,  ReactNode} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Loader } from "lucide-react";
import { AdminNavbar } from "@/components/admin-navbar";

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
    <div className="mb-4 overflow-hidden rounded-md border border-brand-100">
      <button
        type="button"
        className="flex w-full items-center justify-between bg-white px-4 py-3 text-left font-display text-lg font-semibold text-brand-900 transition-colors hover:bg-brand-50"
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

export default function CallForPapersPage() {
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await fetch("/api/public/content/call-for-papers");
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-mist flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const displayContent = content || {
    theme: "L'Économie Post-Pandémie : Défis et Opportunités",
    axes: [
      "Économie post-COVID et reprise économique",
      "Transformation digitale et innovation",
      "Développement durable et économie verte",
      "Économie sociale et solidaire",
      "Finance islamique et fintech",
      "Commerce international et géopolitique",
    ],
    types: [
      {
        title: "Communications orales",
        desc: "Présentation de 20 minutes + 10 minutes de questions",
      },
      {
        title: "Posters",
        desc: "Présentation visuelle lors de la session poster",
      },
      {
        title: "Tables rondes",
        desc: "Débats thématiques avec plusieurs intervenants",
      },
      { title: "Ateliers", desc: "Sessions interactives et participatives" },
    ],
    modalites: [
      "Résumé : 300-500 mots",
      "Mots-clés : 3-5 termes",
      "Axes thématiques : Sélectionner 1 ou 2 axes",
      "Format : PDF ou Word",
      "Langue : Français ou Anglais",
    ],
  };

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-mist">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Date limite de soumission des résumés{" "}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">30 Janvier 2026</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Notification d'acceptation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">05 Février 2026</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Date limite de soumission des communications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">15 Mars 2026</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Notification d'acceptation des communications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">20 Mars 2026</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Ouverture des inscriptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">25 Mars 2026</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium" id="call">
                  Fermeture des inscriptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">05 Avril 2026</p>
              </CardContent>
            </Card>
          </div>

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
                          <h4 className="font-semibold text-brand-900 mb-2" id="procedure">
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
                              <span className="font-semibold text-brand-900 mb-2">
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
                          <h4 className="font-semibold text-brand-900 mb-2">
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
                              <span className="italic text-brand-900">
                                Bankers, Markets and Investors
                              </span>{" "}
                               classée au rang 4 dans le classement FNEGE.
                            </li>
                            <li>
                              •{" "}
                              <span className="italic text-brand-900">Sustainability</span>{" "}
                               classée Q1 dans Scopus.
                            </li>
                            <li>
                              •{" "}
                              <span className="italic text-brand-900">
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
          <a
            href="#call"
            className="fixed bottom-6 right-6 bg-brand-600 text-white p-3 rounded-full shadow-lg hover:bg-brand-700 transition-colors z-50"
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
