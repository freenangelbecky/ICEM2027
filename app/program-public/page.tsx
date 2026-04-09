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
import { Calendar, MapPin, FileText, Clock, Presentation, Users, Coffee, UtensilsCrossed, Award } from "lucide-react";
import Link from "next/link";
import { HomeHeader } from "@/components/header";
import { HomeNavbar } from "@/components/home-navbar";
import { HomeFooter } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { HeroSection } from "@/components/hero-section";

type ProgramSession = {
  time: string;
  title: string;
  type?: "ceremony" | "plenary" | "parallel" | "roundtable" | "break" | "meal";
  room?: string;
  speakers?: string[];
  topics?: (string | ReactNode)[];
};

type ParticipantDashboardProps = {
  children?: ReactNode;
};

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

export default function ProgramPage({ children }: ParticipantDashboardProps) {
  const [activeDay, setActiveDay] = useState(1)

  // Programme détaillé basé sur le PDF mis à jour avec les corrections des pages 3, 4 et 7
  const programData = {
    day1: [
      {
        time: "12h00 - 14h00",
        title: "Accueil et inscription des participant(e)s",
        type: "ceremony" as const,
        room: "Hôtel Royal Karthago Resort & Thalasso Djerba"
      },
      {
        time: "14h30 - 15h30",
        title: "Allocutions officielles",
        type: "ceremony" as const,
        speakers: [
          "Pr. Mehrez Romdhane - Président de l'Université de Gabès",
          "Pr. Malek El Weriemmi - Directeur de l'ISG de Gabès",
          "M. Walid Tabboubi - Gouverneur de Médenine"
        ],
        room: "Salle des Conférences"
      },
      {
        time: "15h30 - 17h00",
        title: "Session plénière",
        type: "plenary" as const,
        speakers: [
          "Pr. Claude Berthomieu : « Crises géo-économiques, Genèse de la Théorie Macroéconomique et ses Bifurcations : Questionnements en vue d'un possible renouvellement (dans le contexte de l'IA?) »",
          "Pr. Zied Ftiti : « L'économie des illusions vertes : comment les entreprises utilisent la dette pour signaler leur durabilité ? »",
          "Pr. Hadj Nekka : « La recherche en gestion des ressources humaines : quel potentiel de développement à l'ère de la responsabilité sociale des entreprises »"
        ],
        room: "Salle des Conférences"
      },
      {
        time: "17h00 - 18h30",
        title: "Session 1: Énergie, Émissions de CO2 et Économie Circulaire",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Mohamed Jaouad & Dr. Tahar Lassoued"],
        room: "Salle 1",
        topics: [
          "Mefteh Haifa, Abbes Dorra et Bahloul Manel : Energy consumption, transport and emissions CO2: Recent evidence from panel data analysis for Africa Sub-Saharan region",
          "Cherif Mohamed Riadh : High ESG, Hidden Vulnerabilities: Detecting Supply Chain and Digital Dependency Risks with Generative AI",
          "Kanzari Emna, Fricano Stefano, Gioacchino Fazio et Jing Yu : Can Chinese FDI reduce energy poverty in Africa? The mediating role of socio-economic and technological development",
          "Samet Hend : L'économie circulaire: fondements conceptuels, cadre théorique et état des lieux en Tunisie",
          "Mahmoudi Abdennasser et El Weriemmi Malek : سياسة دعم الوفرة على محك الأزمات دراسة تحليلية من منظور التطور التاريخي لدعم المحروقات في ليبيا وتأثيره على الميزانية العامة (1591-0209)",
          "Bouguila Sihem : Les mécanismes de finance durable au service de l'économie circulaire territoriale: opportunités, limites et leviers d'action",
          "Kilani Hadda, Hadrich Emna et Chakroun Faten : Exploring the nexus between Artificial Intelligence and CO2 Emissions in African Countries: A Dynamic Panel Analysis"
        ]
      },
      {
        time: "17h00 - 18h30",
        title: "Session 2: Gouvernance, institutions et intelligence artificielle",
        type: "parallel" as const,
        speakers: ["Modérateurs: Pr.Slim Mahfoudh & Dr. Maha Kalai"],
        room: "Salle 2",
        topics: [
          "Hattab Ons : Coproduction des services publics et performance institutionnelle: une analyse des GIC dans la gouvernance locale tunisienne",
          "Khairallah Marwa : Generative AI Adoption in Emerging Markets: The Role of Trust, Culture, and Institutions in Tunisia",
          "Smairia Imen : Déterminants du développement du gouvernement électronique en Tunisie : une analyse par cointégration et modèle VECM (2008-2023)",
          "Ayed Abir et Amri Fethi : L'effet médiateur de la RSE sur la relation entre la gouvernance d'entreprise et le rétablissement de résultat comptable",
          "Nasri Khaled et Najeh Hajer : Governance, Digital Adaptation and Firm Resilience during the COVID-19 Crisis: Quasi-Experimental Evidence from Tunisian Firms"
        ]
      },
      {
        time: "17h00 - 18h30",
        title: "Session 3: table ronde: Economie régénérative (session 1)",
        type: "roundtable" as const,
        speakers: ["Coordinateurs: Pr. Nathalie Hilmi, Mme. Agustina Lo Bianco, M. Christoph Ebell"],
        room: "Salle 3",
        topics: [
          "Thème 1: Régulation du commerce et transformation des systèmes économiques",
          "Thème 2: Vers une économie régénérative: articulation entre marchés, environnement et société"
        ]
      }
    ],
    day2: [
      {
        time: "8h30 - 10h30",
        title: "Session 4: Intelligence Artificielle et Transformation Digitale au service du Développement Durable",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Fethi Amri & Dr. Wahiba Nasfi"],
        room: "Salle 1",
        topics: [
          "Benabdallah Sabah et Benabid Nadia : L'impact de l'intelligence artificielle sur la durabilité économique et environnementale: une analyse économétrique des pays émergents",
          "Cherif Mohamed Riadh : Artificial Intelligence as a Driver of Regional Economic Resilience to Multiple Crises: Evidence from a Difference-in-Differences Analysis of European NUTS2 Regions",
          "Sekrafi Habib et Hajji Raja : Moderating role of artificial intelligence in the relationship between renewable energy and economic growth",
          "Brahmi Chrifa et Boujelbene Younes : The effects of big data on firm performance in Tunisia",
          "Azizi Rawya : TIC et pollution: le cas des pays de l'OCDE"
        ]
      },
      {
        time: "8h30 - 10h30",
        title: "Session 5: Intelligence Artificielle et Transformation Digitale au service du Développement Durable",
        type: "parallel" as const,
        speakers: ["Discutants: Pr.Younes Ben Zayed & Dr. Khaled Nasri"],
        room: "Salle 2",
        topics: [
          "Amara Soumaya et Zouari Ghazi : Modèle conceptuel du lien entre RSE et performance environnementale : le rôle médiateur de l'innovation verte dans le contexte tunisien",
          "Issaoui Amel : The Impact of Managerial Overconfidence on Corporate Social Responsibility: The Moderating Role of Corporate Governance Mechanisms",
          "Guesmi Amal : Intelligence artificielle et modèles de développement durable: vers une approche intégrée de la résilience économique, sociale et environnementale",
          "Trifa Sonia : Optimization-Based Decision Support for Sustainable Municipal Waste Collection Systems: A Hybrid Arc-Node Routing Approach"
        ]
      },
      {
        time: "10h30 - 11h00",
        title: "Pause-café",
        type: "break" as const
      },
      {
        time: "11h00 - 13h00",
        title: "Session 6: Changement Climatiques et Sécurité Alimentaire",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Zouhaier Hadhek & Dr. Ahlem Boubaker"],
        room: "Salle 1",
        topics: [
          "Abdouli Mohamed : Assessing the Effects of Climate Change Conditions and Environmental Policies on Agriculture and foot security in African Economies",
          "Mahdhi Naceur : Risque climatique, vulnérabilité et résilience socio-économique de l'agriculture oasienne. Cas des oasis littorales de Gabès",
          "Mahfoudhi Wissal, Bakari Saif et El Weriemmi Malek : The interconnection between Agricultural sector and the three pillars of sustainable development in developing countries: What does the evidence really say?",
          "Lajmi Imen et Kharrat Nesrine : Vers une démarche écologique du développement durable"
        ]
      },
      {
        time: "11h00 - 13h00",
        title: "Session 7: Digitalisation, inclusion financière et comptabilité carbone",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Zied Ftiti & Pr.Tijani Amara"],
        room: "Salle 2",
        topics: [
          "Makni Ichrak : Beyond the Critical Threshold: Non-Linear Effects of Digitalization on Financial Inclusion in the MENA Region",
          "Dahmen Isra : Directives de reporting ESG des bourses et atténuation du carbone une analyse internationale",
          "Ezouidi Rima : Les crypto-monnaies et les rendements du marché boursier canadien : révélation de l'impact du Bitcoin et de l'Ethereum sur les rendements de l'indice TSX",
          "Issa Aya : Linear and Non-linear Determinants of the Tunisian Stock Market Index",
          "Makni Ichrak : Digitalization and Financial Inclusion in MENA Countries: Symmetric and Asymmetric Evidence from PMG-ARDL and PMG-NARDL Models",
          "Hatmi Zeineb : Intelligence artificielle, IFRS 9 et finance islamique : leviers pour un développement durable et inclusif du système bancaire",
          "Zidi Ahmed : Financial Development, Financial Instability, and Economic Growth in North Africa: Empirical Validation",
          "Rejab Donia et Amara Tijani : How Green Finance Shapes Banking Performance: Evidence from ESG Integration and Environmental Innovation in Chinese Commercial Banks"
        ]
      },
      {
        time: "13h00 - 14h30",
        title: "Déjeuner",
        type: "meal" as const
      },
      {
        time: "14h30 - 16h",
        title: "Session 8: Gouvernance, Politiques Monétaires et Efficacité Institutionnelle",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Foued Gabsi & Dr. Arafet Hamida"],
        room: "Salle 1",
        topics: [
          "Messaoud Hanen et Hadhek Zouhaier : Corruption, blanchiment d'argent et croissance économique",
          "Hazoug Abdeslem et Hadhek Zouhaier : l'impact de la corruption sur l'investissement et sur la croissance économique: cas des pays développés et des pays en développement",
          "Zraiga Firas et El Weriemmi Malek : Independence of the central bank and inflation in Tunisia : Between monetary credibility and fiscal dominance",
          "Othmani Abdelhafidh : Does economic policy uncertainty affect monetary policy and election's governance in the United States?",
          "Mahdhi Menyar, Messaoudi Laila et Amri Fethi : Exploring Post-Crisis Strategic Reconfiguration: A Clustering-DEA Approach to Economic and Social Efficiency",
          "Essghaier Rania et Ahmadi Ali : Calendar Anomalies in Cryptocurrency Markets: An Empirical Study on Bitcoin and Ethereum"
        ]
      },
      {
        time: "14h30 - 16h",
        title: "Session 9: Entrepreneuriat, innovation et intelligence artificielle",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Hadj Nekka & Pr. Foued Khlifi"],
        room: "Salle 2",
        topics: [
          "Obay Maissa, Gioacchino Fazio et Fricano Stefano : Exploring user preference towards innovative game-based learning: Evidence from Q methodology",
          "Achour Henda : The Mediating Effect of Entrepreneurial Self-Efficacy on the Relationship between Digital Skills, Mentoring, and Women's Entrepreneurship in Tunisia",
          "Khairallah Marwa : Beyond Environmental Commitment? Drivers of Eco-Innovation Among Tunisian Entrepreneurs",
          "Benabid Nadia et Benabdallah Sabah : Artificial intelligence, a real driver for sustainable and resilient entrepreneurship: a study on the determinants of green and blue start-up performance",
          "Achour Henda : Démarches et outils d'accompagnement: déterminants du succès de l'innovation sociale en Tunisie",
          "Khairallah Marwa : Reframing Entrepreneurial Accounting for Sustainability Linking Green Innovation, ESG Reporting, and SDG Impact Measurement",
          "Ezzedini Lotfi et Jeribi Ahmed : Generative AI and sustainability education towards ethical adaptive learning"
        ]
      },
      {
        time: "16h00 - 16h30",
        title: "Pause-café",
        type: "break" as const
      },
      {
        time: "16h30 - 18h00",
        title: "Session 10: Marchés de Capitaux et Innovation Financière",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Mounir Dahmani & Pr. Mouna Amari"],
        room: "Salle 1",
        topics: [
          "Ben Mechichi Bilel, Kalai Maha, Chibani Hajer et Helali Kamel : Cryptocurrency Volatility and Exchange Rate Regimes: Nonlinear and Asymmetric Spillovers Across China, France, and the United Kingdom",
          "Rtimi Zied : Analyse de la contribution de l'accès au microcrédit sur le niveau de vie des bénéficiaires en Tunisie",
          "Chibani Hajer, Lafi Amen, Ben Machichi Bilel et Helali Kamel : Asymmetric Dynamics of Financial Innovation and Digital Economy on Economic Growth in BRICS Countries: Evidence from ARDL and NARDL Approaches",
          "Moraliyska Monika : AI-Driven Green Investment Screening in the European Union",
          "Mahdhi Menyar, Messaoudi Laila, Elamine Maryam et Amri Fethi : Integrating DEA Efficiency Scores into Machine Learning Models: An Application to European Firms",
          "Akermi Najwa : Impact of Renewable Energy Investments on Economic Growth in Tunisia"
        ]
      },
      {
        time: "16h30 - 18h00",
        title: "Session 11: Logistique durable, tourisme durable",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Nouri Chtourou & Dr.Sihem Bouguila"],
        room: "Salle 2",
        topics: [
          "Ben Abbès Yosra, Maazoun Bouthaina et Kammoun Raoudha : Green Supply Chain and Organizational Performance: Empirical Evidence from Tunisian Industrial Firms",
          "Azouz Imen : Integration of The Tunisian Manufacturing Industry into Global Value Chains",
          "Khairallah Marwa : Understanding Trust in Generative AI Travel Recommendations: An Affordance and Credibility Perspective",
          "Rhouma Amina, Mahdhi Menyar et Massoudi Laila : A Hybrid Imprecise DEA and Hierarchical Clustering Approach for Sustainable Supplier Segmentation: Evidence from the Petrochemical Sector",
          "Adsi Sirine : L'optimisation de la logistique urbaine à l'ère des technologies émergentes: une analyse bibliométrique",
          "Miled Amina, Tlig Houcine et Fehi Amri : Optimization and resolution of the vehicle routing problem : case of the National Petroleum Distribution Company",
        ]
      },
      {
        time: "16h30 - 18h00",
        title: "Session 12: table ronde: Economie régénérative (session 2)",
        type: "roundtable" as const,
        speakers: ["Coordinateurs: Pr. Nathalie Hilmi, Mme. Agustina Lo Bianco, M. Christoph Ebell"],
        room: "Salle 3",
        topics: [
          "Thème 1: Régulation du commerce et transformation des systèmes économiques",
          "Thème 2: Vers une économie régénérative: articulation entre marchés, environnement et société"
        ]
      }
    ],
    day3: [
      {
        time: "8h30 - 10h30",
        title: "Session 13: Croissance Inclusive, Microfinance et Lutte contre la Pauvreté",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Alain safa & Pr. Naceur Mahdhi"],
        room: "Salle 1",
        topics: [
          "Raddaoui Mariem et El Weriemmi Malek : Effets de l'inclusion financière sur la croissance inclusive dans les pays de la région MENA",
          "Rtimi Zied : Le microcrédit comme instrument de réduction de la pauvreté en Tunisie",
          "Joulak Rahma : Croissance inclusive, Informalité et Redistribution des richesses dans les pays du Maghreb: le rôle modérateur du secteur informel",
          "Hrabi Houdoud, El Weriemmi Malek, Bouezmarni Taoufik et Taamouti Abderrahim : Rich Lives, Poor Deaths: Income-Linked Health Inequality in North and West Africa"
        ]
      },
      {
        time: "8h30 - 10h30",
        title: "Session 14: intelligence artificielle, Management et marketing",
        type: "parallel" as const,
        speakers: ["Discutants: Pr. Hadj Nekka & Dr. Hajer Najeh"],
        room: "Salle 2",
        topics: [
          "Ernez Belkis, Mzali Yosra et Chebbi Aziza : Du Consommateur au Consommateur- Entreprneur: Déterminants de la revente et du commerce social dans la mode de seconde main en ligne",
          "Nasser Hajer : Les facteurs d'adoption de l'intelligence artificielle et leur effet sur le comportement d'achat: Cas des consommateurs tunisiens",
          "Bouteraa Amira et Bouaziz Fatma : La relation entre les pratiques de GRH durable et le bien-être au travail: un modèle conceptuel",
          "Bouzid Amira : L'intelligence artificielle et la dynamique de l'emploi dans les pays du G 20: création ou destruction d'emplois"
        ]
      },
      {
        time: "10h45 - 13h00",
        title: "Session Plénière - Clôture du colloque",
        type: "plenary" as const,
        room: "Salle des Conférences",
        topics: [
          <div key="topic-1" className="space-y-2">
            <div>Panel de discussion: l'université du futur: entre durabilité et intelligence artificielle</div>
            <div className="ml-5 text-gray-600 text-sm italic">Modérateur : Pr. Zouhaier Hadhek</div>
          </div>,
          <div key="topic-2" className="space-y-2">
            <div>Conclusions de la Table ronde: Economie régénérative</div>
            <div className="ml-5 text-gray-600 text-sm">Clôture des travaux et recommandations stratégiques: Fondements de la note de politique publique: Orientation pour l'élaboration du Policy Brief</div>
            <div className="ml-5 text-gray-600 text-sm italic">(Modérateurs : Pr. Nathalie Hilmi, Mme. Agustina Lo Bianco, M. Christoph Ebell)</div>
          </div>,
          <div key="topic-3" className="space-y-2">
            <div>Allocution de clôture</div>
          </div>
        ]
      },
      {
        time: "13h00",
        title: "Déjeuner",
        type: "meal" as const
      }
    ]
  }

  // FORCE l'utilisation du programme détaillé en dur
  const displayContent = programData

  const getSessionIcon = (type?: string) => {
    switch (type) {
      case "plenary":
        return <Presentation className="w-5 h-5" />
      case "parallel":
        return <Users className="w-5 h-5" />
      case "roundtable":
        return <Users className="w-5 h-5" />
      case "break":
        return <Coffee className="w-5 h-5" />
      case "meal":
        return <UtensilsCrossed className="w-5 h-5" />
      case "ceremony":
        return <Award className="w-5 h-5" />
      default:
        return <Clock className="w-5 h-5" />
    }
  }

  const getSessionColor = (type?: string) => {
    switch (type) {
      case "plenary":
        return "border-emerald-500 bg-emerald-50/50"
      case "parallel":
        return "border-blue-500 bg-blue-50/50"
      case "roundtable":
        return "border-purple-500 bg-purple-50/50"
      case "break":
        return "border-amber-500 bg-amber-50/50"
      case "meal":
        return "border-orange-500 bg-orange-50/50"
      case "ceremony":
        return "border-rose-500 bg-rose-50/50"
      default:
        return "border-gray-400 bg-gray-50/50"
    }
  }

  const days = [
    { number: 1, date: "10 Avril 2026", label: "Jour 1", color: "emerald" },
    { number: 2, date: "11 Avril 2026", label: "Jour 2", color: "emerald" },
    { number: 3, date: "12 Avril 2026", label: "Jour 3", color: "emerald" }
  ]

  const getDayData = (day: number) => {
    switch (day) {
      case 1:
        return displayContent.day1
      case 2:
        return displayContent.day2
      case 3:
        return displayContent.day3
      default:
        return []
    }
  }

  return (
    <div>
      {/* Header */}
      <HomeHeader />

      {/* Hero Section */}
      <HeroSection />

      {/* Navbar interne */}
      <HomeNavbar />

      <div className="container mx-auto px-4 py-12">
          {/* Day Selector */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-white rounded-xl shadow-lg p-2 gap-2">
              {days.map((day) => (
                <button
                  key={day.number}
                  onClick={() => setActiveDay(day.number)}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                    activeDay === day.number
                      ? `bg-gradient-to-r from-${day.color}-500 to-${day.color}-600 text-amber-400 shadow-md scale-105`
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <div className="text-xs opacity-80">{day.label}</div>
                  <div className="text-sm mt-1">{day.date}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Program Content */}
          <div className="max-w-6xl mx-auto">
            <Card className="shadow-2xl border-0 overflow-hidden bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-b">
                <CardTitle className="text-3xl text-gray-800">
                  {days.find(d => d.number === activeDay)?.date}
                </CardTitle>
                <CardDescription className="text-base">
                  {days.find(d => d.number === activeDay)?.label}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-6">
                  {(getDayData(activeDay) || []).map((session: ProgramSession, idx: number) => (
                    <div
                      key={idx}
                      className={`group border-l-4 ${getSessionColor(session.type)} rounded-r-xl p-6 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 p-3 bg-white rounded-lg shadow-sm">
                          {getSessionIcon(session.type)}
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-bold text-lg text-gray-800">
                              {session.time}
                            </span>
                            {session.type && (
                              <span className="px-3 py-1 bg-white rounded-full text-xs font-medium text-gray-600 shadow-sm">
                                {session.type === "plenary" && "Plénière"}
                                {session.type === "parallel" && "Parallèle"}
                                {session.type === "roundtable" && "Table ronde"}
                                {session.type === "break" && "Pause"}
                                {session.type === "meal" && "Repas"}
                                {session.type === "ceremony" && "Cérémonie"}
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-3">
                            {session.title}
                          </h3>
                          
                          {session.room && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                              <MapPin className="w-4 h-4" />
                              <span>{session.room}</span>
                            </div>
                          )}

                          {session.speakers && session.speakers.length > 0 && (
                            <div className="mt-4 space-y-2">
                              {session.speakers.map((speaker, sidx) => (
                                <div
                                  key={sidx}
                                  className="flex items-start gap-2 text-sm text-gray-700 bg-white/60 p-3 rounded-lg"
                                >
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                  <span>{speaker}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {session.topics && session.topics.length > 0 && (
                            <div className="mt-4 space-y-2">
                              {session.topics.map((topic, tidx) => (
                                <div
                                  key={tidx}
                                  className="flex items-start gap-2 text-sm text-gray-700 bg-white/60 p-3 rounded-lg"
                                >
                                  <div className="w-2 h-2 bg-teal-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                  {typeof topic === "string" ? <span>{topic}</span> : topic}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Info Box */}
            <div className="mt-8 grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-emerald-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <Presentation className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">Sessions Plénières</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Conférences principales avec des experts reconnus
                </p>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-teal-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-teal-100 rounded-lg">
                    <Users className="w-6 h-6 text-teal-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">Sessions Parallèles</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Communications scientifiques et présentations thématiques
                </p>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-cyan-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-cyan-100 rounded-lg">
                    <Coffee className="w-6 h-6 text-cyan-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800">Réseautage</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Pauses et moments d'échange entre participants
                </p>
              </div>
            </div>
          </div>
    </div>

    {/* Footer */}
    <HomeFooter />
  </div>
  );
}