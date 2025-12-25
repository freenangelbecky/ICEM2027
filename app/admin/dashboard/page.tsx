"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, FileText, Calendar, CreditCard, Check, X, Download, Filter } from "lucide-react"
import { AdminNavbar } from "@/components/admin-navbar"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalParticipants: 0,
    totalResumes: 0,
    resumesEnAttente: 0,
    inscriptionsValidees: 0,
    inscriptionsEnAttente: 0,
  })
  const [resumes, setResumes] = useState([])
  const [payments, setPayments] = useState([])
  const [resumeFilter, setResumeFilter] = useState("en_attente")
  const [paymentFilter, setPaymentFilter] = useState("en_attente")

  useEffect(() => {
    fetchStats()
    fetchResumes()
    fetchPayments()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
  }

  const fetchResumes = async () => {
    try {
      const response = await fetch("/api/admin/abstracts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setResumes(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
  }

  const fetchPayments = async () => {
    try {
      const response = await fetch("/api/admin/payments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setPayments(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
  }

  const handleResumeAction = async (id: string, action: string) => {
    try {
      console.log("[v0] Frontend: Calling handleResumeAction with id:", id, "action:", action)

      const response = await fetch(`/api/admin/abstracts/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: action }),
      })

      console.log("[v0] Frontend: Response status:", response.status)
      const responseData = await response.json()
      console.log("[v0] Frontend: Response data:", responseData)

      if (response.ok) {
        console.log("[v0] Frontend: Update successful, refreshing data")
        fetchResumes()
        fetchStats()
      } else {
        console.error("[v0] Frontend: Update failed:", responseData)
        alert(`Erreur: ${responseData.message || "Échec de la mise à jour"}`)
      }
    } catch (error) {
      console.error("[v0] Frontend: Error in handleResumeAction:", error)
      alert("Erreur lors de la mise à jour du résumé")
    }
  }

  const handlePaymentAction = async (paymentId: string, statut: string, raison_rejet = "") => {
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ statut, raison_rejet }),
      })

      if (response.ok) {
        fetchPayments()
        fetchStats()
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
  }

  const filteredResumes = resumes.filter((r: any) => r.status === resumeFilter)
  const filteredPayments = payments.filter((p: any) => p.statut === paymentFilter)

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      <div className="container mx-auto px-4 py-8">
        {/* Statistiques */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalParticipants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Résumés soumis</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalResumes}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Résumés en Attente</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.resumesEnAttente}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inscriptions validées</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inscriptionsValidees}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inscriptions en Attente</CardTitle>
              <Filter className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inscriptionsEnAttente}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="resumes" className="space-y-4">
          <TabsList>
            <TabsTrigger value="resumes">Gestion des résumés</TabsTrigger>
            <TabsTrigger value="paiements">Validation des paiements</TabsTrigger>
          </TabsList>

          <TabsContent value="resumes" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Résumés soumis</CardTitle>
                    <CardDescription>Gérez et validez les résumés</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={resumeFilter === "en_attente" ? "default" : "outline"}
                      onClick={() => setResumeFilter("en_attente")}
                    >
                      En attente
                    </Button>
                    <Button
                      size="sm"
                      variant={resumeFilter === "accepte" ? "default" : "outline"}
                      onClick={() => setResumeFilter("accepte")}
                    >
                      Acceptés
                    </Button>
                    <Button
                      size="sm"
                      variant={resumeFilter === "refuse" ? "default" : "outline"}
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
                      {resumeFilter === "en_attente" ? "en attente" : resumeFilter === "accepte" ? "accepté" : "refusé"}
                    </div>
                  ) : (
                    filteredResumes.map((resume: any) => (
                      <div key={resume.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{resume.titre}</h4>
                            <p className="text-sm text-gray-600">Par {resume.auteurs}</p>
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
                        <p className="text-sm text-gray-700 mb-3">{resume.resume.substring(0, 200)}...</p>
                        <div className="flex gap-2">
                          {resume.status === "en_attente" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleResumeAction(resume.id, "accepte")}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Accepter
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResumeAction(resume.id, "refuse")}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Refuser
                              </Button>
                            </>
                          )}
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
                    <CardDescription>Validez ou rejetez les preuves de paiement soumises</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={paymentFilter === "en_attente" ? "default" : "outline"}
                      onClick={() => setPaymentFilter("en_attente")}
                    >
                      En attente
                    </Button>
                    <Button
                      size="sm"
                      variant={paymentFilter === "validee" ? "default" : "outline"}
                      onClick={() => setPaymentFilter("validee")}
                    >
                      Validés
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredPayments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Aucun paiement {paymentFilter === "en_attente" ? "en attente de validation" : "validé"}
                    </div>
                  ) : (
                    filteredPayments.map((payment: any) => (
                      <div key={payment.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">
                              {payment.registrations?.users?.prenom} {payment.registrations?.users?.nom}
                            </h4>
                            <p className="text-sm text-gray-600">{payment.registrations?.users?.email}</p>
                            <p className="text-sm text-gray-600">
                              Institution: {payment.registrations?.users?.institution}
                            </p>
                          </div>
                          <Badge variant="outline">{payment.montant} MAD</Badge>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-sm font-medium text-gray-600">Type de preuve</p>
                            <p className="text-sm">{payment.type_preuve}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Date soumission</p>
                            <p className="text-sm">{new Date(payment.date_soumission).toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded mb-3">
                          <p className="text-sm font-medium mb-2">Preuve jointe</p>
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
                              onClick={() => handlePaymentAction(payment.id, "validee")}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Valider
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handlePaymentAction(payment.id, "rejetee", "Preuve de paiement invalide")}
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
    </div>
  )
}
