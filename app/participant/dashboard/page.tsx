"use client";

import { useState, useEffect, ReactNode } from "react";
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
  FileText,
  CreditCard,
  Calendar,
  Plus,
  Eye,
  Upload,
  ExternalLink,
  Download,
  Loader2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AbstractDetailModal } from "@/components/abstract-detail-modal-part";
import { Navbar } from "@/components/navbar";
import AuthGuard from "@/components/authguard";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { toast } from "sonner";

interface ParticipantDashboardProps {
  children: ReactNode;
}

export default function ParticipantDashboard({
  children,
}: ParticipantDashboardProps) {
  const [user, setUser] = useState<any>(null);
  const [resumes, setResumes] = useState([]);
  const [fullPapers, setFullPapers] = useState([]);
  const [inscription, setInscription] = useState<any>(null);
  const [payment, setPayment] = useState<any>(null);
  const [selectedAbstract, setSelectedAbstract] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadingInvitation, setDownloadingInvitation] = useState<number | null>(null);
  const [downloadingInvitationEn, setDownloadingInvitationEn] = useState<number | null>(null);
  const [downloadingInvitationResume, setDownloadingInvitationResume] =
    useState<number | null>(null);
  const [downloadingInvitationResumeEn, setDownloadingInvitationResumeEn] =
    useState<number | null>(null);
  const [loadingDelete, setLoadingDelete] = useState<string | null>(null)

  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchResumes(parsedUser.email);
      fetchFullPapers(parsedUser.email);
      fetchInscription(parsedUser.email);
      fetchPayment();
    }
  }, []);

  const apiFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("user") || "{}");

    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        "X-User-Email": userData.email,
        "Content-Type": "application/json",
      },
    });
  };
const refetchAbstracts = async () => {
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  if (userData.email) {
    await fetchResumes(userData.email);
  }
}

  const fetchResumes = async (userEmail: string) => {
    try {
      console.log("[v0] Frontend: Fetching abstracts...");
      const response = await apiFetch("/api/participant/abstracts");
      console.log("[v0] Frontend: Response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("[v0] Frontend: Received abstracts:", data);
        console.log("[v0] Frontend: Number of abstracts:", data.length);
        setResumes(data);
      } else {
        console.error("[v0] Frontend: Response not OK:", await response.text());
      }
    } catch (error) {
      console.error("Erreur lors du chargement des résumés:", error);
    }
  };

  const fetchFullPapers = async (userEmail: string) => {
    try {
      const response = await apiFetch("/api/participant/full-papers");
      if (response.ok) {
        const data = await response.json();
        setFullPapers(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des articles:", error);
    }
  };

  const fetchInscription = async (userEmail: string) => {
    try {
      const response = await apiFetch("/api/participant/registration");
      if (response.ok) {
        const data = await response.json();
        setInscription(data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement de l'inscription:", error);
    }
  };

  const fetchPayment = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      const token = localStorage.getItem("token");

      const response = await fetch(
        `/api/participant/payment?registration_id=${inscription?.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-User-Email": userData.email,
          },
        }
      );

      const data = await response.json();
      console.log("PAYMENT FETCHED:", data);
      setPayment(data);
    } catch (err) {
      console.error(err);
      setPayment(null);
    }
  };
const deleteAbstract = async (abstractId: string) => {
  if (!confirm("Supprimer cet abstract ? Cette action est irréversible.")) return

  setLoadingDelete(abstractId)
  try {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
      const token = localStorage.getItem("token");
    const response = await fetch(`/api/participant/abstracts/${abstractId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-User-Email': userData.email,          // ✅ CRUCIAL
        'Content-Type': 'application/json'
      }
    })
console.log("📡 Status:", response.status)
  console.log("📡 Headers:", Object.fromEntries(response.headers.entries()))
    if (response.ok) {
      await refetchAbstracts()  // Refresh liste
      toast.success("Abstract supprimé !")
    } else {
      const { message } = await response.json()
      toast.error(message || "Erreur suppression")
    }
  } catch (error) {
    toast.error("Erreur réseau")
  } finally {
    setLoadingDelete(null)
  }
}

  const handleDownloadInvitation = async (paperId: number) => {
    try {
      setDownloadingInvitation(paperId);
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      console.log("Téléchargement pour paper ID:", paperId);

      // ✅ CHANGEMENT ICI : Utiliser un query parameter au lieu d'un path parameter
      const response = await fetch(
        `/api/participant/invitation-letter?paper_id=${paperId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "X-User-Email": userData.email,
          },
        }
      );

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erreur response:", errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }

      const blob = await response.blob();
      console.log("Blob reçu, taille:", blob.size, "type:", blob.type);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Lettre_Acceptation.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log("Téléchargement réussi!");
    } catch (error: any) {
      console.error("Erreur complète:", error);
      alert(
        `Impossible de télécharger la lettre d'acceptation: ${error.message}`
      );
    } finally {
      setDownloadingInvitation(null);
    }
  };
  const handleDownloadInvitationEn = async (paperId: number) => {
    try {
      setDownloadingInvitationEn(paperId);
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      console.log("Téléchargement pour paper ID:", paperId);

      // ✅ CHANGEMENT ICI : Utiliser un query parameter au lieu d'un path parameter
      const response = await fetch(
        `/api/participant/invit-letter-art-en?paper_id=${paperId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "X-User-Email": userData.email,
          },
        }
      );

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erreur response:", errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }

      const blob = await response.blob();
      console.log("Blob reçu, taille:", blob.size, "type:", blob.type);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Acceptance_Letter.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log("Téléchargement réussi!");
    } catch (error: any) {
      console.error("Erreur complète:", error);
      alert(
        `Impossible de télécharger la lettre d'acceptation: ${error.message}`
      );
    } finally {
      setDownloadingInvitationEn(null);
    }
  };
  const handleDownloadInvitationResume = async (resumeId: number) => {
    try {
      setDownloadingInvitationResume(resumeId);
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      console.log("Téléchargement pour résumé ID:", resumeId);

      // ✅ CHANGEMENT ICI : Utiliser un query parameter au lieu d'un path parameter
      const response = await fetch(
        `/api/participant/invitation-letter-resume?resume_id=${resumeId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "X-User-Email": userData.email,
          },
        }
      );

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erreur response:", errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }

      const blob = await response.blob();
      console.log("Blob reçu, taille:", blob.size, "type:", blob.type);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Lettre_Acceptation.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log("Téléchargement réussi!");
    } catch (error: any) {
      console.error("Erreur complète:", error);
      alert(
        `Impossible de télécharger la lettre d'acceptation: ${error.message}`
      );
    } finally {
      setDownloadingInvitationResume(null);
    }
  };

  const handleDownloadInvitationResumeEn = async (resumeId: number) => {
    try {
      setDownloadingInvitationResumeEn(resumeId);
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      console.log("Téléchargement pour résumé ID:", resumeId);

      // ✅ CHANGEMENT ICI : Utiliser un query parameter au lieu d'un path parameter
      const response = await fetch(
        `/api/participant/invit-letter-en?resume_id=${resumeId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "X-User-Email": userData.email,
          },
        }
      );

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erreur response:", errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }

      const blob = await response.blob();
      console.log("Blob reçu, taille:", blob.size, "type:", blob.type);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Acceptance_Letter.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log("Téléchargement réussi!");
    } catch (error: any) {
      console.error("Erreur complète:", error);
      alert(
        `Impossible de télécharger la lettre d'acceptation: ${error.message}`
      );
    } finally {
      setDownloadingInvitationResumeEn(null);
    }
  };

  const getPaymentMethodLabel = () => {
    if (!payment) return "Non soumis";

    switch (payment.type_preuve) {
      case "sans_fichier":
        return "Paiement en espèces";
      case "bon_commande":
        return "Bon de commande";
      case "recu_virement":
        return "Virement bancaire";
      default:
        return "Non soumis";
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "validated":
        return "default";
      case "payment_submitted":
        return "secondary";
      case "payment_pending":
        return "outline";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "payment_pending":
        return "En attente de paiement";
      case "payment_submitted":
        return "Paiement en attente de validation";
      case "validated":
        return "Inscription validée";
      case "rejected":
        return "Inscription rejetée";
      default:
        return status;
    }
  };

  const handleViewFile = async (paper: any) => {
    try {
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      await fetch("/api/participant/full-papers/block", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-User-Email": userData.email,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paper_id: paper.id }),
      });

      window.open(paper.fichier_url, "_blank");
    } catch (err) {
      console.error(err);
      alert("Impossible de bloquer la soumission");
    }
  };

  console.log("Payment debug:", payment);
  console.log("type_preuve:", payment?.type_preuve);
  console.log("payment existe?", !!payment);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <Navbar role="participant" />

        <header className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Bienvenue, {user?.prenom} {user?.nom}
                </h1>
                <p className="text-gray-600">{user?.institution}</p>
              </div>
              
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Mes résumés
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resumes.length}</div>
                {resumes.length > 0 && (
                  <Badge className="mt-2">
                    {resumes.filter((r: any) => r.status === "accepte").length}{" "}
                    accepté(s)
                  </Badge>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Articles soumis
                </CardTitle>
                <Upload className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{fullPapers.length}</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Articles complets
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Statut d'inscription
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Badge
                  variant={getStatusBadgeVariant(inscription?.statut || "")}
                >
                  {getStatusLabel(inscription?.statut) || "Non inscrit"}
                </Badge>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="resumes" className="space-y-4">
            <TabsList className="space-x-1 bg-transparent border-b border-gray-200">
              <TabsTrigger value="resumes">Mes résumés</TabsTrigger>
              <TabsTrigger value="articles">Mes communications</TabsTrigger>
              <TabsTrigger value="inscription">Inscription</TabsTrigger>
            </TabsList>

            <TabsContent value="resumes" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 p-6">
                  <div className="space-y-1">
                  <CardTitle>Mes résumés soumis</CardTitle>
                  <CardDescription>
                    Gérez vos soumissions pour le colloque
                  </CardDescription>
                  </div>
                  <div className="self-end">
                  <Link href="/submit-abstract">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau résumé
                </Button>
              </Link></div>
                </CardHeader>
                <CardContent>
                  {resumes.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">Aucun résumé soumis</p>
                      <Link href="/submit-abstract">
                        <Button>Soumettre un résumé</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumes.map((resume: any) => (
                        <div key={resume.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">
                                  {resume.titre}
                                </h4>
                                {!resume.isMainAuthor && (
                                  <Badge variant="outline" className="text-xs">
                                    Co-auteur
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {user?.institution} - {user?.pays}
                              </p>
                              {resume.coauthors &&
                                resume.coauthors.length > 0 && (
                                  <p className="text-sm text-gray-500 mt-1">
                                    Co-auteurs:{" "}
                                    {resume.coauthors
                                      .map((ca: any) => ca.name)
                                      .join(", ")}
                                  </p>
                                )}
                              <p className="text-sm text-gray-500">
                                Soumis le{" "}
                                {new Date(
                                  resume.created_at
                                ).toLocaleDateString()}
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
                              {resume.status === "accepte"
                                ? "✓ Accepté"
                                : resume.status === "refuse"
                                ? "X Refusé"
                                : "⏳ En attente"}
                            </Badge>
                          </div>
                          <p className="text-sm font-bold text-gray-500 mt-1">
                            Résumé :
                          </p>
                          <p className="text-sm text-gray-700 mb-3">
                            {resume.resume.substring(0, 150)}...
                          </p>
                          <div className="flex gap-2">
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedAbstract(resume);
                                setIsModalOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                            </Button>

                            {resume.status === "accepte" &&
                              resume.isMainAuthor && (
                                <Link
                                  href={`/participant/submit-paper?abstract_id=${resume.id}`}
                                >
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <Upload className="h-4 w-4 mr-1" />
                                    Soumettre l'article
                                  </Button>
                                </Link>
                              )}
                            {resume.status === "accepte" && (
                              <Button
                                size="sm"
                                variant="default"
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() =>
                                  handleDownloadInvitationResume(resume.id)
                                }
                                disabled={
                                  downloadingInvitationResume === resume.id
                                }
                              >
                                {downloadingInvitationResume === resume.id ? (
                                  <>
                                    <Download className="h-4 w-4 mr-1 animate-pulse" />
                                    Téléchargement...
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4 mr-1" />
                                    Lettre d'acceptation
                                  </>
                                )}
                              </Button>
                            )}
                            {resume.status === "accepte" && (
                              <Button
                                size="sm"
                                variant="default"
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() =>
                                  handleDownloadInvitationResumeEn(resume.id)
                                }
                                disabled={
                                  downloadingInvitationResumeEn === resume.id
                                }
                              >
                                {downloadingInvitationResumeEn === resume.id ? (
                                  <>
                                    <Download className="h-4 w-4 mr-1 animate-pulse" />
                                    Downloading...
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4 mr-1" />
                                    Acceptance Letter
                                  </>
                                )}
                              </Button>
                            )}
                            {/* ✅ BOUTON CONDITIONNEL */}
    {resume.status === "en_attente" ? (
      <Button
        variant="destructive"
        size="sm"
        onClick={() => deleteAbstract(resume.id)}
        disabled={loadingDelete === resume.id}
        className="ml-2"
      >
        {loadingDelete === resume.id ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Suppression...
          </>
        ) : (
          <>
            <Trash2 className="w-4 h-4 mr-2" />
            
          </>
        )}
      </Button>
    ) : (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              disabled 
              className="ml-2 opacity-50 cursor-not-allowed"
              title="Suppression impossible : abstract accepté"
            >
              <Trash2 className="w-4 h-4 text-gray-400" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Impossible de supprimer un abstract accepté</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="articles" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Mes articles complets</CardTitle>
                      <CardDescription>
                        Consultez vos articles soumis
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {fullPapers.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">Aucun article soumis</p>
                      <p className="text-sm text-gray-600 mb-4">
                        Soumettez votre article complet pour un résumé accepté
                      </p>
                      <Link href="/participant/submit-paper">
                        <Button>Soumettre un article</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {fullPapers.map((paper: any) => (
                        <div key={paper.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <p className="text-sm text-gray-600">
                                Basé sur le résumé:{" "}
                                {paper.titre || "Résumé associé"}
                              </p>
                              {paper.coauthors &&
                                paper.coauthors.length > 0 && (
                                  <p className="text-sm text-gray-500 mt-1">
                                    Co-auteurs:{" "}
                                    {paper.coauthors
                                      .map((ca: any) => ca.name)
                                      .join(", ")}
                                  </p>
                                )}
                              <p className="text-sm text-gray-500">
                                Soumis le{" "}
                                {new Date(
                                  paper.created_at || paper.date_soumission
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge
                              variant={
                                paper.status === "accepte"
                                  ? "default"
                                  : paper.status === "refuse"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {paper.status === "accepte"
                                ? "✓ Accepté"
                                : paper.status === "refuse"
                                ? "✗ Refusé"
                                : "⏳ En attente"}
                            </Badge>
                          </div>
                          <div className="flex gap-2 mt-3">
                            {paper.fichier_url && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewFile(paper)}
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                Voir le fichier
                              </Button>
                            )}
                            {paper.status === "accepte" && (
                              <Button
                                size="sm"
                                variant="default"
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() =>
                                  handleDownloadInvitation(paper.id)
                                }
                                disabled={downloadingInvitation === paper.id}
                              >
                                {downloadingInvitation === paper.id ? (
                                  <>
                                    <Download className="h-4 w-4 mr-1 animate-pulse" />
                                    Téléchargement...
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4 mr-1" />
                                    Lettre d'acceptation
                                  </>
                                )}
                              </Button>
                            )}
                            {paper.status === "accepte" && (
                              <Button
                                size="sm"
                                variant="default"
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() =>
                                  handleDownloadInvitationEn(paper.id)
                                }
                                disabled={downloadingInvitationEn === paper.id}
                              >
                                {downloadingInvitationEn === paper.id ? (
                                  <>
                                    <Download className="h-4 w-4 mr-1 animate-pulse" />
                                    Downloading...
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4 mr-1" />
                                    Acceptance Letter
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inscription" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Inscription au colloque</CardTitle>
                  <CardDescription>
                    Complétez votre inscription et paiement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!inscription ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">
                        Vous n'êtes pas encore inscrit
                      </p>
                     {/*  <Link href="/register-event">
                        <Button disabled>Commencer l'inscription</Button>
                      </Link>*/}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-3 mb-6">
                        <div className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                [
                                  "payment_pending",
                                  "payment_submitted",
                                  "validated",
                                  "rejected",
                                ].includes(inscription.statut)
                                  ? "bg-blue-600 text-white"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              1
                            </div>
                            <div className="w-1 h-8 bg-gray-200"></div>
                          </div>
                          <div className="pt-1">
                            <h4 className="font-semibold">
                              Type de participation
                            </h4>
                            <p className="text-sm text-gray-600">
                              {inscription.type_participation}
                            </p>
                            <p className="text-sm text-gray-600">
                              Montant: {inscription.montant}{" "}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                ["payment_submitted", "validated"].includes(
                                  inscription.statut
                                )
                                  ? "bg-blue-600 text-white"
                                  : inscription.statut === "payment_pending"
                                  ? "bg-yellow-600 text-white"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              2
                            </div>
                            <div className="w-1 h-8 bg-gray-200"></div>
                          </div>
                          <div className="pt-1">
                            <h4 className="font-semibold">Mode de paiement</h4>
                            <p className="text-sm text-gray-600">
                              {getPaymentMethodLabel()}
                            </p>

                            {inscription.statut === "payment_pending" &&
                              (!payment || payment.statut === "en_attente") && (
                                <Link
                                  href={`/register-event/payment/?registration_id=${inscription.id}`}
                                >
                                  <Button size="sm" className="mt-2">
                                    Soumettre le paiement
                                  </Button>
                                </Link>
                              )}
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                inscription.statut === "validated"
                                  ? "bg-green-600 text-white"
                                  : inscription.statut === "rejected"
                                  ? "bg-red-600 text-white"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {inscription.statut === "validated" ? (
                                <Eye className="h-6 w-6" />
                              ) : inscription.statut === "rejected" ? (
                                "✕"
                              ) : (
                                "3"
                              )}
                            </div>
                          </div>
                          <div className="pt-1">
                            <h4 className="font-semibold">
                              Validation par l'administrateur
                            </h4>

                            <br />
                            {inscription.statut === "rejected" && (
                              <Link href="/register-event">
                                <Button size="sm" className="mt-2">
                                  Refaire l'inscription
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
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
      {children}
    </AuthGuard>
  );
}

