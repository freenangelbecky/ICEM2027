"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  FileText,
  Calendar,
  CreditCard,
  Check,
  X,
  Download,
  Filter,
  Eye,
} from "lucide-react";
import { AbstractDetailModal } from "@/components/abstract-detail-modal";
import { Navbar } from "@/components/navbar";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalParticipants: 0,
    totalResumes: 0,
    totalarticles: 0,
    totalInscriptions: 0,
    totalAuteurs: 0,
    resumesAccepte: 0,
    articleAccepte: 0,
    inscriptionsValidees: 0,
    inscriptionsEnAttente: 0,
  });
  const [exportLoading, setExportLoading] = useState(false)
  const [resumes, setResumes] = useState([]);
  const [articles, setArticles] = useState([]);
  const [payments, setPayments] = useState([]);
  const [resumeFilter, setResumeFilter] = useState("en_attente");
  const [articleFilter, setArticleFilter] = useState("en_attente");
  const [paymentFilter, setPaymentFilter] = useState("en_attente");
  //const [selectedResume, setSelectedResume] = useState<any>(null);
  const [selectedAbstract, setSelectedAbstract] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null)


  useEffect(() => {
    fetchStats();
    fetchResumes();
    fetchArticles();
    fetchPayments();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const fetchResumes = async () => {
    try {
      const response = await fetch("/api/admin/abstracts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) {
        const data = await response.json();
        setResumes(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };
  const fetchArticles = async () => {
    try {
      const response = await fetch("/api/admin/articles", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      console.log("articles status", response.status);
      const data = await response.json();
      console.log("articles data", data);
      if (response.ok) {
        setArticles(data);
      } else {
        alert("Erreur articles: " + (data?.message || response.status));
      }
    } catch (error) {
      console.error("Erreur fetchArticles:", error);
    }
  };
  // Fonction pour télécharger un article
const downloadArticle = async (paperId: string, fileUrl: string, titre: string) => {
  if (!fileUrl) {
    alert("Aucun fichier disponible pour cet article.");
    return;
  }

  setDownloadingId(paperId)

  try {
    const token = localStorage.getItem("token");
    
    // ✅ Vérifier que le token existe
    if (!token) {
      alert("Session expirée. Veuillez vous reconnecter.");
      window.location.href = "/login";
      return;
    }
    
    console.log("🔑 Token présent:", token.substring(0, 20) + "...")
    console.log("📥 Téléchargement article:", paperId)
    
    const apiUrl = `/api/admin/download?paper_id=${paperId}&file_url=${encodeURIComponent(fileUrl)}`
    
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("📡 Response status:", response.status)

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Erreur API:", error)
      
      if (response.status === 401) {
        alert("Session expirée. Veuillez vous reconnecter.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }
      
      throw new Error(error.message || "Impossible de télécharger le fichier");
    }

    // Vérifier le content-type
    const contentType = response.headers.get("content-type")
    
    if (contentType?.includes("application/json")) {
      const error = await response.json();
      throw new Error(error.message || "Erreur serveur");
    }

    // Récupérer le blob
    const blob = await response.blob();
    console.log("📦 Blob reçu, taille:", blob.size)

    // Créer le lien de téléchargement
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    
    const cleanTitle = titre
      .replace(/[^a-z0-9àâäéèêëïîôöùûüç\s-]/gi, '_')
      .replace(/\s+/g, '_')
      .toLowerCase()
      .substring(0, 50)
    
    link.download = `${cleanTitle}_${paperId}.pdf`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(link.href);
    
    console.log("✅ Fichier téléchargé avec succès");
    
  } catch (error: any) {
    console.error("❌ Erreur téléchargement:", error);
    alert(`Erreur: ${error.message}`);
  } finally {
    setDownloadingId(null)
  }
};

  const fetchPayments = async () => {
    try {
      const response = await fetch("/api/admin/payments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPayments(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const handleResumeAction = async (id: string, action: string) => {
    try {
      console.log(
        "[v0] Frontend: Calling handleResumeAction with id:",
        id,
        "action:",
        action
      );

      const response = await fetch(`/api/admin/abstracts/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: action }),
      });

      console.log("[v0] Frontend: Response status:", response.status);
      const responseData = await response.json();
      console.log("[v0] Frontend: Response data:", responseData);

      if (response.ok) {
        console.log("[v0] Frontend: Update successful, refreshing data");
        fetchResumes();
        fetchStats();
      } else {
        console.error("[v0] Frontend: Update failed:", responseData);
        alert(`Erreur: ${responseData.message || "Échec de la mise à jour"}`);
      }
    } catch (error) {
      console.error("[v0] Frontend: Error in handleResumeAction:", error);
      alert("Erreur lors de la mise à jour du résumé");
    }
  };
  const handleArticleAction = async (id: string, action: string) => {
    try {
      console.log(
        "[v0] Frontend: Calling handleArticleAction with id:",
        id,
        "action:",
        action
      );

      const response = await fetch(`/api/admin/articles/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: action }),
      });

      console.log("[v0] Frontend: Response status:", response.status);
      const responseData = await response.json();
      console.log("[v0] Frontend: Response data:", responseData);

      if (response.ok) {
        console.log("[v0] Frontend: Update successful, refreshing data");
        fetchArticles();
        fetchStats();
      } else {
        console.error("[v0] Frontend: Update failed:", responseData);
        alert(`Erreur: ${responseData.message || "Échec de la mise à jour"}`);
      }
    } catch (error) {
      console.error("[v0] Frontend: Error in handleResumeAction:", error);
      alert("Erreur lors de la mise à jour du résumé");
    }
  };

  const handlePaymentAction = async (
    paymentId: string,
    statut: string,
  ) => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ statut }),
      });

      if (response.ok) {
        fetchPayments();
        fetchStats();
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const filteredResumes = resumes.filter((r: any) => r.status === resumeFilter);
  const filteredArticles = articles.filter(
    (a: any) => a.status === articleFilter
  );
  const filteredPayments = payments.filter(
    (p: any) => p.statut === paymentFilter
  );

  const exportData = async () => {
    setExportLoading(true)
    
    try {
      const token = localStorage.getItem("token")
      
      console.log("📥 Récupération des données...")
      
      const response = await fetch("/api/admin/export-data", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Erreur lors de l'export")
      }

      const data = await response.json()
      console.log("📦 Données reçues:", data.participants.length, "participants")

      // Créer le fichier Excel
      const worksheet = XLSX.utils.json_to_sheet(data.participants)
      
      // Définir la largeur des colonnes
      const columnWidths = [
        { wch: 30 }, // Nom
        { wch: 30 }, // Prénom
        { wch: 35 }, // Email
        { wch: 40 }, // Institution
        { wch: 30 }, // Mail co auteur
        { wch: 40 }, // Affiliation co auteur
        { wch: 15 }, // Resumé oui / non
        { wch: 15 }, // art compl oui / non
        { wch: 18 }, // inscri auteur oui / non
        { wch: 18 }, // inscri co auteur oui / non
        { wch: 20 }, // auteur present oui / non
        { wch: 20 }, // co auteur present oui / non
        { wch: 18 }, // nbr total présent
        { wch: 18 }, // Chb single oui / non
        { wch: 18 }, // Chb double oui / non
        { wch: 12 }, // accomp ad
        { wch: 12 }, // accomp enf
        { wch: 10 }, // nb chb
        { wch: 15 }, // Pays
        { wch: 18 }, // en ligne oui / non
        { wch: 20 }, // Mod pmt
        { wch: 22 }, // Jusificatif envoyé oui / non
        { wch: 30 }, // inscrit présent sans art oui / non
        { wch: 50 }, // Remarque
      ]
      worksheet['!cols'] = columnWidths

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "Participants")

      // Générer le fichier
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      
      // Télécharger
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `export_colloque_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

     

    } catch (error: any) {
      console.error("❌ Erreur export:", error)
      alert(`Erreur lors de l'export: ${error.message}`)
    } finally {
      setExportLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="admin" />

      <div className="container mx-auto px-4 py-8">
        {/* Statistiques */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total inscrits au site
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalParticipants}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total résumés
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalResumes}
              </div>
            </CardContent>
          </Card>
<Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total communications
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalarticles}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total inscrits au colloque
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalInscriptions}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total auteurs
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalAuteurs}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Résumés acceptés
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.resumesAccepte}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Communications Acceptées
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.articleAccepte}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Inscriptions validées
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.inscriptionsValidees}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="resumes" className="space-y-4">
          <TabsList className="space-x-1 bg-transparent border-b border-gray-200">
            <TabsTrigger value="resumes">Gestion des résumés</TabsTrigger>
            <TabsTrigger value="articles">Gestion des articles</TabsTrigger>
            <TabsTrigger value="paiements">
              Validation des paiements
            </TabsTrigger>
            <TabsTrigger value="paiements" onClick={() => exportData()}>
              Exporter les données
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resumes" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Résumés soumis</CardTitle>
                    <CardDescription>
                      Gérez et validez les résumés
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={
                        resumeFilter === "en_attente" ? "default" : "outline"
                      }
                      onClick={() => setResumeFilter("en_attente")}
                    >
                      En attente
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        resumeFilter === "accepte" ? "default" : "outline"
                      }
                      onClick={() => setResumeFilter("accepte")}
                    >
                      Acceptés
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        resumeFilter === "refuse" ? "default" : "outline"
                      }
                      onClick={() => setResumeFilter("refuse")}
                    >
                      Refusés
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredResumes.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Aucun résumé{" "}
                      {resumeFilter === "en_attente"
                        ? "en attente"
                        : resumeFilter === "accepte"
                        ? "accepté"
                        : "refusé"}
                    </div>
                  ) : (
                    filteredResumes.map((resume: any) => (
                      <div key={resume.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{resume.titre}</h4>
                            <p className="text-sm text-gray-600">
                              Par {resume.auteurs}
                            </p>
                          </div>
                          <Badge
                            variant={
                              resume.status === "accepte"
                                ? "default"
                                : resume.status === "refuse"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {resume.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-3">
                          {resume.resume.substring(0, 200)}...
                        </p>
                        <div className="flex gap-2">
                          {resume.status === "en_attente" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleResumeAction(resume.id, "accepte")
                                }
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Accepter
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleResumeAction(resume.id, "refuse")
                                }
                              >
                                <X className="h-4 w-4 mr-1" />
                                Refuser
                              </Button>
                            </>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedAbstract(resume);
                              setIsModalOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Voir
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

  <TabsContent value="articles" className="space-y-4">
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Articles soumis</CardTitle>
            <CardDescription>Gérez et validez les articles</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={articleFilter === "en_attente" ? "default" : "outline"}
              onClick={() => setArticleFilter("en_attente")}
            >
              En attente
            </Button>
            <Button
              size="sm"
              variant={articleFilter === "accepte" ? "default" : "outline"}
              onClick={() => setArticleFilter("accepte")}
            >
              Acceptés
            </Button>
            <Button
              size="sm"
              variant={articleFilter === "refuse" ? "default" : "outline"}
              onClick={() => setArticleFilter("refuse")}
            >
              Refusés
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucun article{" "}
              {articleFilter === "en_attente"
                ? "en attente"
                : articleFilter === "accepte"
                ? "accepté"
                : "refusé"}
            </div>
          ) : (
            filteredArticles.map((article: any) => (
              <div key={article.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{article.titre}</h4>
                    <p className="text-sm text-gray-600">
                      Par {article.auteurs}
                    </p>
                  </div>
                  <Badge
                    variant={
                      article.status === "accepte"
                        ? "default"
                        : article.status === "refuse"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {article.status}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  {article.status === "en_attente" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          handleArticleAction(article.id, "accepte")
                        }
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Accepter
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          handleArticleAction(article.id, "refuse")
                        }
                      >
                        <X className="h-4 w-4 mr-1" />
                        Refuser
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadArticle(article.id, article.fichier_url, article.titre)}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Télécharger
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  </TabsContent>

  <TabsContent value="paiements" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Validation des paiements</CardTitle>
                    <CardDescription>
                      Validez ou rejetez les preuves de paiement soumises
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={
                        paymentFilter === "en_attente" ? "default" : "outline"
                      }
                      onClick={() => setPaymentFilter("en_attente")}
                    >
                      En attente
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        paymentFilter === "validee" ? "default" : "outline"
                      }
                      onClick={() => setPaymentFilter("validee")}
                    >
                      Validés
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        paymentFilter === "rejetee" ? "default" : "outline"
                      }
                      onClick={() => setPaymentFilter("rejetee")}
                    >
                      Rejetés
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredPayments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Aucun paiement{" "}
                      {paymentFilter === "en_attente"
                        ? "en attente de validation"
                        : "validé"}
                    </div>
                  ) : (
                    filteredPayments.map((payment: any) => (
                      <div key={payment.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">
                              {payment.registrations?.users?.prenom}{" "}
                              {payment.registrations?.users?.nom}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {payment.registrations?.users?.email}
                            </p>
                            <h5 className="font-semibold">Institution:</h5>{" "}
                            <p className="text-sm text-gray-600">
                              {payment.registrations?.users?.institution}
                            </p>
                            <h5 className="font-semibold">
                              Nombre d'accompagnants:
                            </h5>{" "}
                            <p className="text-sm text-gray-600">
                              {payment.registrations?.nombre_accompagnateurs_adulte} adulte(s) et {payment.registrations?.nombre_accompagnateurs_enf} enfant(s)
                            </p>
                            <h5 className="font-semibold">
                              Montant à payer:
                            </h5>{" "}
                            <p className="text-sm text-gray-600">
                              {payment.montant} 
                            </p>
                          </div>

                          
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-3">
                          <div>
                            <h5 className="font-semibold">Type de preuve</h5>
                            <p className="text-sm">{payment.type_preuve}</p>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded mb-3">
                          <h5 className="font-semibold">Preuve jointe</h5>
                          <a
                            href={payment.preuve_paiement_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline inline-flex items-center gap-1"
                          >
                            <Download className="h-4 w-4" />
                            Voir la preuve
                          </a>
                        </div>

                        {payment.statut === "en_attente" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handlePaymentAction(payment.id, "validee")
                              }
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Valider
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handlePaymentAction(
                                  payment.id,
                                  "rejetee",
                                )
                              }
                            >
                              <X className="h-4 w-4 mr-1" />
                              Rejeter
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <AbstractDetailModal
        abstract={selectedAbstract}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
