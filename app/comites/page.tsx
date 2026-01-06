// app/comites/page.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HomeHeader } from "@/components/header";
import { HomeNavbar } from "@/components/home-navbar";
import { HomeFooter } from "@/components/footer";
import { HeroSection } from "@/components/hero-section";

const comiteScientifique = [
  "ABAOUB Nadia (ESCM, Université de la Manouba)",
  "AFFES Habib (FSEGS, Université de Sfax)",
  "AMARA Mohamed (Université de Sabratha, Libye)",
  "AMARA Tijani (ISAEG, Université de Gafsa)",
  "AMARI Mouna (ISGG, Université de Gabès)",
  "AMRI Fethi (ISGG, Université de Gabès)",
  "AYOUB Hassan (Université libanaise, Liban)",
  "BARDI Wajdi (ISGG, Université de Gabès)",
  "BE NAYED Walid (ISGG, Université de Gabès)",
  "BECHIR Riadh (IRAM, Université de Gabès)",
  "BEN AMEUR Fayçal (FSEGT, Université de Tunis El Manar)",
  "BEN KAHLA Karim (ESCM, Université de la Manouba)",
  "BEN YOUSSEF Adel (Université Côte d’Azur, France)",
  "BERTHOMIEU Claude (Université Côte d’Azur, France)",
  "BOUDABBOUS Sami (FSEGS, Université de Sfax)",
  "BOUEZMANI Taoufik (Université de Sherbrooke, Canada)",
  "BOUJELBAN Younes (FSEGS, Université de Sfax)",
  "BOUZGUENDA Karima (FSEGS, Université de Sfax)",
  "CHARFEDDINE Lanouar (ISGG, Université de Gabès)",
  "CHKONDALI Ridha (FSEGN, Université de Carthage)",
  "CHOUK Souad (ESCM, Université de la Manouba)",
  "CHTOUROU Nouri (FSEGS, Université de Sfax)",
  "DAHMANI Mounir (ISAEG, Université de Gafsa)",
  "DAMMAK Saida (IHECC, Université de Carthage)",
  "DECANTIS Stefano (Université de Palerme, Italie)",
  "DHIB Nahla (FS, Université Côte d’Azur, France)",
  "EL WERIEMMI Malek (ISGG, Université de Gabès)",
  "FERRANTE Mauro (Université de Palerme, Italie)",
  "FTITI Zied (EDC Paris Business School)",
  "GABSI Foued (FSEGS, Université de Sfax)",
  "GIOACCHINO Fazio (Université de Palerme, Italie)",
  "GLACHANT Jean Michel (Association Internationale de l’Économie Énergétique)",
  "HADHEK Zouhaier (ISGG, Université de Gabès)",
  "HAFOUDHI Houda (ISGG, Université de Gabès)",
  "HILMI Nathalie (Université Côte d’Azur, France)",
  "HLALI Kamel (FSEGS, Université de Sfax)",
  "JAOUAD Mohamed (IRAM, Université de Gabès)",
  "JARBOUI Anis (FSEGS, Université de Sfax)",
  "KABOUB Fadhel (Organisation de coopération en matière d’éducation, Université de Denison, États-Unis d’Amérique)",
  "KERTOUS Mourad (UFR Droit-sc.eco, Université de Brest)",
  "KHLIFI Foued (ISGG, Université de Gabès)",
  "KISSWANI Khaled (Université des Sciences et Technologies, Koweït)",
  "LAHLOU Chérif (Université d’Oran 2, Algérie)",
  "LANKAOUI Latifa (Université Mohamed V Rabat, Maroc)",
  "LASSOUED Mongi (FSEGS, Université de Sousse)",
  "MABROUKI Mohamed (ISAEG, Université de Gafsa)",
  "MAGGIO Giuseppe (Université de Palerme, Italie)",
  "MAHDHI Naceur (ISGG, Université de Gabès)",
  "MAHFOUDH Slim (ISAAS, Université de Sfax)",
  "MAKTOUF Samir (FSEGT, Université de Tunis El Manar)",
  "MALIKI Samir (Université de Western Bretagne, Brest, France)",
  "MAMADOU Asngar (Université de N’Djamena, Tchad)",
  "MIGDADI Hazem (Collège de gestion et de technologie d'Oman)",
  "MOUSSA Zakaria (IAE Économie et Gestion, Université de Nantes, France)",
  "MZALI Hassen (IHEC, Université de Carthage)",
  "NASRI Wadie (ISGG, Université de Gabès)",
  "OBEID Hassan (Paris School of Business, France)",
  "PLENK Valentin (Université de HOF, Allemagne)",
  "RAGNY Ludovic (Université de Côte d’Azur, France)",
  "ROMANA Nicola (Université des Études de Palerme, Italie)",
  "SAFA Alain (Université Côte d’Azur, France)",
  "SGHAIER Mongi (IRAM, Université de Gabès)",
  "SMIDA Mounir (FSEGS, Université de Sousse)",
];

const comiteOrganisation = [
  "BENALI Anis (ISGG, Université de Gabès)",
  "BOUBAKER Ahlem (ISGG, Université de Gabès)",
  "BOUGUILA Sihem (ISGG, Université de Gabès)",
  "GHAIBI Nadia (ISGG, Université de Gabès)",
  "HAFSA Sarra (ISGG, Université de Gabès)",
  "HAMIDA Arafet (ISGG, Université de Gabès)",
  "LASSOUED Tahar (ISGG, Université de Gabès)",
  "NAJEH Hajer (ISGG, Université de Gabès)",
  "NASFI Wahiba (ISGG, Université de Gabès)",
  "NASRI Khaled (ISGG, Université de Gabès)",
  "SALEM Boukthir (ISGG, Université de Gabès)",
];

// ✅ FONCTION TRI ALPHABÉTIQUE
function splitIntoTwoColumns(items: string[]) {
  const sorted = [...items].sort((a, b) => a.localeCompare(b));
  const mid = Math.ceil(sorted.length / 2);
  return {
    col1: sorted.slice(0, mid),
    col2: sorted.slice(mid),
  };
}

export default function ComitesPage() {
  const scientifiqueColumns = splitIntoTwoColumns(comiteScientifique);
  const organisColumns = splitIntoTwoColumns(comiteOrganisation);
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <HomeHeader />

      {/* Hero */}
      <HeroSection />

      {/* Navbar */}
      <HomeNavbar />

      {/* Section Comités */}
      <section id="scientifique" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Titre principal */}

          {/* Comité Scientifique */}
          <section>
            <Card className="border-0 shadow-2xl bg-gradient-to-br from-blue-50 via-white to-indigo-50 hover:shadow-3xl transition-all duration-500">
              <CardHeader className="pb-8 pt-12">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-4 h-20 bg-gradient-to-b from-green-600  to-green-600 rounded-full shadow-lg" />
                  <div>
                    <h4 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-green-600 bg-clip-text text-transparent mb-6">
                      Comité Scientifique
                    </h4>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* ✅ 2 COLONNES ALIGNÉES */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    {scientifiqueColumns.col1.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-blue-100 hover:border-blue-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-blue-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    {scientifiqueColumns.col2.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-blue-100 hover:border-blue-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-blue-900">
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
          {/* Comité d'Organisation */}
          <section id="organisation">
            <Card className="border-0 mt-8 shadow-2xl bg-gradient-to-br from-green-50 via-white to-emerald-50 hover:shadow-3xl transition-all duration-500">
              <CardHeader className="pb-8 pt-12">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-4 h-20 bg-gradient-to-b from-green-600 to-green-600 rounded-full shadow-lg" />
                  <div>
                    <h4 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-green-600 bg-clip-text text-transparent mb-6">
                      Comité d'Organisation
                    </h4>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* ✅ 2 COLONNES ALIGNÉES */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    {organisColumns.col1.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-emerald-100 hover:border-emerald-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-emerald-900">
                          {nom}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    {organisColumns.col2.map((nom, index) => (
                      <div
                        key={index}
                        className="group flex items-start gap-3 p-4 rounded-xl bg-white/50 hover:bg-white hover:shadow-md transition-all border border-emerald-100 hover:border-emerald-200 cursor-default"
                      >
                        <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full mt-1 flex-shrink-0 shadow-sm" />
                        <span className="text-gray-800 font-medium text-medium leading-relaxed group-hover:text-emerald-900">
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

      {/* Footer */}
      <HomeFooter />
    </div>
  );
}
