import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, FileText, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image"; // {/* AJOUT : Importer le composant Image */}

export default function HomePage() {
  const importantDates = [
    { date: "30 janvier 2026", event: "Date limite de soumission des résumés" },
    { date: "305 février 2026", event: "Notification d'acceptation" },
    {
      date: "15 mars 2026",
      event: "Date limite de soumission des communications",
    },
    { date: "20 mars 2026", event: "Notification d'acceptation" },
    { date: "05 avril 2026", event: "Ouverture des inscriptions" },
    { date: "08 avril 2026", event: "Date limite des inscriptions" },
    //{ date: "10-11-12 avril 2026", event: "Dates du colloque" },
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header id="header" className="bg-white shadow-sm border-b">
        <div className="flex mx-2 px-4 py-4">
          <div className="flex place-items-baseline items-center">
            {/* MODIFICATION : Remplacer le texte simple par les logos + texte */}
            <div className="flex items-center gap-2">
              {/* Logos */}
              <div className="flex place-items-baseline gap-2">
                <Image
                  src="/logo-univ.png" // Doit être dans /public/logo-isg.jpg
                  alt="Logo Univ Gabès"
                  width={90}
                  height={45}
                  className="object-contain h-16 w-auto md:h-18" // Taille responsive
                />
                <Image
                  src="/logo-isg.jpg" // Doit être dans /public/logo-isg.jpg
                  alt="Logo ISG Gabès"
                  width={90}
                  height={45}
                  className="object-contain h-16 w-auto md:h-18" // Taille responsive
                />
                <Image
                  src="/logo-3e.png" // Doit être dans /public/logo-3e.png
                  alt="Logo Unité de Recherche 3E"
                  width={70}
                  height={70}
                  className="object-contain h-15 w-auto md:h-20 md:w-20" // Taille responsive
                />
              </div>
              {/* Titres */}
              <div className="border-l pl-8 md:pl-12">
                <h1 className="text-lg md:text-2xl font-bold text-blue-900">
                  3ème Edition du Colloque International en Economie et Gestion
                </h1>
                <p className="text-xs md:text-sm text-gray-600">
                  Unité de Recherche 3E - ISG Gabès
                </p>
              </div>
            </div>
            {/* FIN DE LA MODIFICATION */}

            <div className="flex place-items-baseline pl-8 md:pl-12 gap-2">
              <Link href="/auth/login">
                <Button variant="outline">Connexion</Button>
              </Link>
              <Link href="/auth/register">
                <Button>S'inscrire</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Les Modèles De Développement Durable A L’épreuve Des Crises :
            L’Intelligence Artificielle, Un Levier D’adaptation Et De Transition
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Rejoignez-nous pour deux journées d'échanges scientifiques sur les
            enjeux économiques contemporains
          </p>
          <div className="flex justify-center items-center gap-6 text-gray-700 mb-8">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>10-12 Avril 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <span>Djerba, Tunisie</span>
            </div>
          </div>
          <Link href="/auth/login">
            <Button
              size="lg"
              className="bg-primary text-white hover:bg-primary/90"
            >
              Soumettre un résumé
            </Button>
          </Link>
        </div>
      </section>
      <section className="flex items-center gap-2 justify-center">
        {/* Navbar interne */}
        <nav id="navbar" className="mt-4 py-4 px-4 bg-white">
          <ul className="flex gap-6 text-sm md:text-base text-green-600 font-medium">
            <li>
              <a href="#appel" className="hover:text-blue-900">
                Appel à com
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
                Invités d'honneur
              </a>
            </li>
          </ul>
        </nav>
      </section>
      {/* Appel à Communication */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" id="appel" />
                Appel à Communication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <h4 className="font-semibold text-blue-900 mb-2">
                  Argumentaire
                </h4>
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
                <h4 className="font-semibold text-blue-900 mb-2">Objectifs</h4>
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

                <div>
                  <h4 className="font-semibold text-blue-900 mb-2" id="axes">
                    Axes thématiques :
                  </h4>
                  <p className="text-gray-600 mb-6 text-justify">
                    La priorité sera accordée aux contributions analysant les
                    modèles de développement durable confrontés aux crises, en
                    mettant en lumière le rôle de l’intelligence artificielle
                    comme levier d’adaptation et de transition. Nous
                    encourageons la soumission de travaux abordant, mais sans se
                    limiter, aux thèmes suivants :
                  </p>
                  <ul className="space-y-1 text-gray-600">
                    <li>
                      <h5 className="font-bold">
                        Axe 1 – Économie, durabilité et intelligence
                        artificielle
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
                    <li>
                      <h5 className="font-bold">
                        Axe 3 - Crises, résilience et développement durable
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
                    <li>
                      <h5 className="font-bold">
                        Axe 4 – Management, innovation et RSE
                      </h5>
                      <ul>
                        <li>
                          • Stratégies managériales pour une organisation
                          durable et résiliente
                        </li>
                        <li>
                          • Intelligence artificielle et transformation des
                          pratiques de gouvernance
                        </li>
                        <li>
                          • Responsabilité sociétale et performance globale
                        </li>
                        <li>• Innovation durable, régénérative et frugale</li>
                        <li>• Transformation numérique des organisations</li>
                        <li>
                          • Digitalisation et performance organisationnelle
                        </li>
                        <li>
                          • Retours d'expérience et cas pratiques de
                          digitalisation.
                        </li>
                      </ul>
                    </li>
                    <li>
                      <h5 className="font-bold">
                        Axe 5 – Gestion des ressources humaines et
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
                        <li>
                          • Leadership responsable et inclusion dans l’ère
                          numérique
                        </li>
                      </ul>
                    </li>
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
                          • Influence de l’IA sur le comportement du
                          consommateur durable
                        </li>
                        <li>
                          • Stratégies de fidélisation et storytelling
                          environnemental
                        </li>
                      </ul>
                    </li>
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
                        <li>• Localisation des ODD </li>
                      </ul>
                    </li>
                    <li>
                      <h5 className="font-bold">
                        Axe 8 – Pédagogie, durabilité et innovation éducative
                      </h5>
                      <ul>
                        <li>
                          • Enseignement supérieur et intégration des ODD dans
                          les curricula
                        </li>
                        <li>
                          • Pédagogies actives et approche par compétences pour
                          la durabilité
                        </li>
                        <li>
                          • Intelligence artificielle et apprentissage adaptatif
                          : promesses et limites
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
                        <li>
                          • Smart destinations et gouvernance territoriale
                        </li>
                        <li>
                          • Expérience touristique responsable et
                          personnalisation des services
                        </li>
                        <li>
                          • Enjeux éthiques, sociaux et environnementaux de l’IA
                          appliquée au tourisme
                        </li>
                      </ul>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4
                    className="font-semibold text-blue-900 mb-2"
                    id="procedure"
                  >
                    Procédure de soumission :
                  </h4>
                  Les résumés doivent contenir les éléments suivants :
                  <ul className="space-y-1 text-gray-600">
                    <li>
                      • La problématique, le cadre théorique, la méthodologie,
                      les principaux résultats (attendus), les principales
                      références bibliographiques.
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
                      • Les résumés et les communications intégrales (en
                      français ou en anglais ou en arabe) sont à adresser (sous
                      format Word) à :{" "}
                      <span className="font-semibold text-blue-900 mb-2">
                        3E.colloque2025@gmail.com
                      </span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">
                    Publication des actes :
                  </h4>
                  À la suite du colloque, les papiers retenus après évaluation
                  par un comité scientifique, feront l’objet de publication dans
                  des journaux indexés.
                  <ul className="space-y-1 text-gray-600">
                    <li>
                      •{" "}
                      <span className="italic text-blue-900">
                        Bankers, Markets and Investors
                      </span>{" "}
                      est classée au rang 4 dans le classement FNEGE.
                    </li>
                    <li>
                      •{" "}
                      <span className="italic text-blue-900">
                        Sustainability
                      </span>{" "}
                      est classée Q1 dans Scopus.
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Dates Importantes */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8" id="dates">
            Dates Importantes
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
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
      <a
        href="#header" // L'id de ta navbar
        className="fixed bottom-6 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
      >
        ↑
      </a>
      {/* Invités d'honneur */}
      <section className="py-12 px-4 bg-white">
        <div className="container mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8" id="invites">
            Invités d'Honneur
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {invites.map((invite, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <img src={invite.photo} alt={invite.nom} />
                  </div>
                  <CardTitle className="text-center">{invite.nom}</CardTitle>
                  <CardDescription className="text-center">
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
          <p className="mt-4 text-gray-900">
            © 2026 Economie Entreprise Environnement (3E)
          </p>
        </div>
      </footer>
    </div>
  );
}
