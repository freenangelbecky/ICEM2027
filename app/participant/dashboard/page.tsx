"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, CreditCard, Calendar, Plus, Eye, Upload, ExternalLink } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ParticipantNavbar } from "@/components/participant-navbar"
import { AbstractDetailModal } from "@/components/abstract-detail-modal"

export default function ParticipantDashboard() {
  const [user, setUser] = useState<any>(null)
  const [resumes, setResumes] = useState([])
  const [fullPapers, setFullPapers] = useState([])
  const [inscription, setInscription] = useState<any>(null)
  const [canRegister, setCanRegister] = useState(false)
  const [selectedAbstract, setSelectedAbstract] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchResumes()
    fetchFullPapers()
    fetchInscription()
    //checkCanRegister()
  }, [])

  /*const checkCanRegister = async () => {
    try {
      const response = await fetch("/api/participant/can-register", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setCanRegister(data.canRegister)
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
  }
*/
  const fetchResumes = async () => {
    try {
      console.log("[v0] Frontend: Fetching abstracts...")
      const response = await fetch("/api/participant/abstracts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      console.log("[v0] Frontend: Response status:", response.status)
      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Frontend: Received abstracts:", data)
        console.log("[v0] Frontend: Number of abstracts:", data.length)
        setResumes(data)
      } else {
        console.error("[v0] Frontend: Response not OK:", await response.text())
      }
    } catch (error) {
      console.error("Erreur lors du chargement des résumés:", error)
    }
  }

  const fetchFullPapers = async () => {
    try {
      const response = await fetch("/api/participant/full-papers", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setFullPapers(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des articles:", error)
    }
  }

  const fetchInscription = async () => {
    try {
      const response = await fetch("/api/participant/registration", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setInscription(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement de l'inscription:", error)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "validated":
        return "default"
      case "payment_submitted":
        return "secondary"
      case "payment_pending":
        return "outline"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "payment_pending":
        return "En attente de paiement"
      case "payment_submitted":
        return "Paiement en attente de validation"
      case "validated":
        return "Inscription validée"
      case "rejected":
        return "Inscription rejetée"
      default:
        return status
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <ParticipantNavbar />

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Bienvenue, {user?.prenom} {user?.nom}
              </h1>
              <p className="text-gray-600">{user?.institution}</p>
            </div>
            <Link href="/submit-abstract">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau résumé
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Statistiques rapides */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mes résumés</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{resumes.length}</div>
              {resumes.length > 0 && (
                <Badge className="mt-2">{resumes.filter((r: any) => r.status === "accepte").length} accepté(s)</Badge>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Articles soumis</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{fullPapers.length}</div>
              <p className="text-xs text-muted-foreground mt-2">Articles complets</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Statut inscription</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Badge variant={getStatusBadgeVariant(inscription?.statut || "")}>
                {getStatusLabel(inscription?.statut) || "Non inscrit"}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="resumes" className="space-y-4">
          <TabsList className="space-x-1 bg-transparent border-b border-gray-200">            <TabsTrigger value="resumes">Mes résumés</TabsTrigger>
            <TabsTrigger value="articles">Mes articles</TabsTrigger>
            <TabsTrigger value="inscription">Inscription</TabsTrigger>
          </TabsList>

          <TabsContent value="resumes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mes résumés soumis</CardTitle>
                <CardDescription>Gérez vos soumissions pour le colloque</CardDescription>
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
                              <h4 className="font-semibold">{resume.titre}</h4>
                              {!resume.isMainAuthor && (
                                <Badge variant="outline" className="text-xs">
                                  Co-auteur
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {resume.axe_thematique} - {resume.type_contribution}
                            </p>
                            {resume.coauthors && resume.coauthors.length > 0 && (
                              <p className="text-sm text-gray-500 mt-1">
                                Co-auteurs: {resume.coauthors.map((ca: any) => ca.name).join(", ")}
                              </p>
                            )}
                            <p className="text-sm text-gray-500">
                              Soumis le {new Date(resume.date_creation).toLocaleDateString()}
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
                                : "... En attente"}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-3">{resume.resume.substring(0, 150)}...</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedAbstract(resume)
                              setIsModalOpen(true)
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Voir
                          </Button>
                          {resume.status === "accepte" && resume.isMainAuthor && (
                            <Link href={`/participant/submit-paper?abstract_id=${resume.id}`}>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                <Upload className="h-4 w-4 mr-1" />
                                Soumettre l'article
                              </Button>
                            </Link>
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
                    <CardDescription>Consultez vos articles soumis</CardDescription>
                  </div>
                  <Link href="/participant/submit-paper">
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Nouvel article
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {fullPapers.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Aucun article soumis</p>
                    <p className="text-sm text-gray-600 mb-4">Soumettez votre article complet pour un résumé accepté</p>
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
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold">{paper.titre}</h4>
                              {!paper.isMainAuthor && (
                                <Badge variant="outline" className="text-xs">
                                  Co-auteur
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">Basé sur le résumé: {paper.abstracts?.titre}</p>
                            {paper.coauthors && paper.coauthors.length > 0 && (
                              <p className="text-sm text-gray-500 mt-1">
                                Co-auteurs: {paper.coauthors.map((ca: any) => ca.name).join(", ")}
                              </p>
                            )}
                            <p className="text-sm text-gray-500">
                              Soumis le {new Date(paper.date_soumission).toLocaleDateString()}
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
                                ? "X Refusé"
                                : "... En attente"}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <a href={paper.fichier_url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Voir le fichier
                            </Button>
                          </a>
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
      <CardDescription>Complétez votre inscription et paiement</CardDescription>
    </CardHeader>
    <CardContent>
      {!inscription ? (
        // pas encore inscrit
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Vous n'êtes pas encore inscrit</p>
          <Link href="/register-event">
            <Button>Commencer l'inscription</Button>
          </Link>
        </div>
      ) : (
                  <div className="space-y-4">
                    {/* Timeline d'inscription */}
                    <div className="space-y-3 mb-6">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              ["payment_pending", "payment_submitted", "validated", "rejected"].includes(
                                inscription.statut,
                              )
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            1
                          </div>
                          <div className="w-1 h-8 bg-gray-200"></div>
                        </div>
                        <div className="pt-1">
                          <h4 className="font-semibold">Type de participation</h4>
                          <p className="text-sm text-gray-600">{inscription.type_participation}</p>
                          <p className="text-sm text-gray-600">Montant: {inscription.montant} MAD</p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              ["payment_submitted", "validated"].includes(inscription.statut)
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
                          <h4 className="font-semibold">Télécharger la preuve de paiement</h4>
                          <p className="text-sm text-gray-600">
                            {inscription.statut === "payment_pending" ? "En attente de preuve" : "Preuve téléchargée"}
                          </p>
                          {inscription.statut === "payment_pending" && (
                            <Link href={`/register-event/payment?registration_id=${inscription.id}`}>
                              <Button size="sm" className="mt-2">
                                Télécharger la preuve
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
                          <h4 className="font-semibold">Validation par l'administrateur</h4>
                          <Badge variant={getStatusBadgeVariant(inscription.statut)} className="mt-2">
                            {getStatusLabel(inscription.statut)}
                          </Badge>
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

      {/* Abstract Detail Modal */}
      <AbstractDetailModal abstract={selectedAbstract} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
