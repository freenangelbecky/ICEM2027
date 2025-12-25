"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Calendar, AlertCircle, Loader } from "lucide-react"
import { useRouter } from "next/navigation"

export default function RegisterEventPage() {
  const [typeParticipation, setTypeParticipation] = useState("")
  const [canRegister, setCanRegister] = useState(false)
  const [checkingAccess, setCheckingAccess] = useState(true)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [registrationRejected, setRegistrationRejected] = useState(false)
  const router = useRouter()

  const tarifs = {
    "communication-orale": { prix: 500, description: "Communication orale (20 min)" },
    poster: { prix: 300, description: "Présentation poster" },
    auditeur: { prix: 200, description: "Participation en tant qu'auditeur" },
    etudiant: { prix: 100, description: "Tarif étudiant (justificatif requis)" },
  }

  useEffect(() => {
    checkAccessStatus()
  }, [])

  const checkAccessStatus = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/auth/login")
        return
      }

      const response = await fetch("/api/participant/can-register", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setCanRegister(data.canRegister)
        setRegistrationRejected(data.registrationRejected)
      } else if (response.status === 401) {
        router.push("/auth/login")
      }
    } catch (error) {
      console.error("Erreur:", error)
      setError("Erreur de vérification d'accès")
    } finally {
      setCheckingAccess(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!typeParticipation) {
      setError("Veuillez sélectionner un type de participation")
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/participant/registration/init", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          typeParticipation,
          montant: tarifs[typeParticipation as keyof typeof tarifs].prix,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const registrationId = data.registration.id
        // Redirect directement vers la page de paiement
        router.push(`/register-event/payment?registration_id=${registrationId}`)
      } else {
        setError(data.message || "Erreur lors de l'inscription")
        setLoading(false)
      }
    } catch (err) {
      console.error("Erreur:", err)
      setError("Erreur de connexion au serveur")
      setLoading(false)
    }
  }

  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Vérification de votre accès...</p>
        </div>
      </div>
    )
  }

  if (!canRegister) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Inscription au Colloque</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  Vous devez avoir un résumé accepté pour pouvoir vous inscrire au colloque. Veuillez attendre la
                  notification d'acceptation de votre résumé.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (registrationRejected) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Inscription au Colloque</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className="border-red-200 bg-red-50 mb-6">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  Votre inscription précédente a été rejetée. Vous pouvez réessayer en sélectionnant un nouveau type de
                  participation ci-dessous.
                </AlertDescription>
              </Alert>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  <h3 className="font-semibold">Type de participation</h3>
                  <div className="grid gap-4">
                    {Object.entries(tarifs).map(([key, tarif]) => (
                      <div
                        key={key}
                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                          typeParticipation === key
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => setTypeParticipation(key)}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-medium">{tarif.description}</h4>
                            <p className="text-sm text-gray-600">
                              {key === "communication-orale" && "Présentation de 20 minutes + questions"}
                              {key === "poster" && "Présentation poster lors de la session dédiée"}
                              {key === "auditeur" && "Participation aux conférences et débats"}
                              {key === "etudiant" && "Tarif préférentiel pour les étudiants"}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="text-lg font-semibold">
                              {tarif.prix} MAD
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold">Total à payer:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {typeParticipation ? tarifs[typeParticipation as keyof typeof tarifs].prix : 0} MAD
                    </span>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading || !typeParticipation}>
                    {loading ? (
                      <>
                        <Loader className="h-4 w-4 mr-2 animate-spin" />
                        Traitement...
                      </>
                    ) : (
                      "Continuer vers le paiement"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Détails de l'inscription</CardTitle>
                <CardDescription>Choisissez votre type de participation</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-4">
                    <h3 className="font-semibold">Type de participation</h3>
                    <div className="grid gap-4">
                      {Object.entries(tarifs).map(([key, tarif]) => (
                        <div
                          key={key}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            typeParticipation === key
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => setTypeParticipation(key)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="font-medium">{tarif.description}</h4>
                              <p className="text-sm text-gray-600">
                                {key === "communication-orale" && "Présentation de 20 minutes + questions"}
                                {key === "poster" && "Présentation poster lors de la session dédiée"}
                                {key === "auditeur" && "Participation aux conférences et débats"}
                                {key === "etudiant" && "Tarif préférentiel pour les étudiants"}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="text-lg font-semibold">
                                {tarif.prix} MAD
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold">Total à payer:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        {typeParticipation ? tarifs[typeParticipation as keyof typeof tarifs].prix : 0} MAD
                      </span>
                    </div>

                    <Button type="submit" className="w-full" disabled={loading || !typeParticipation}>
                      {loading ? (
                        <>
                          <Loader className="h-4 w-4 mr-2 animate-spin" />
                          Traitement...
                        </>
                      ) : (
                        "Continuer vers le paiement"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Informations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold">Dates</h4>
                  <p className="text-gray-600">25-26 Mai 2024</p>
                </div>
                <div>
                  <h4 className="font-semibold">Lieu</h4>
                  <p className="text-gray-600">Université Hassan II, Casablanca</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Processus
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <p>
                    ✓ <strong>Étape 1:</strong> Choisir le type
                  </p>
                  <p>
                    → <strong>Étape 2:</strong> Uploader preuve paiement
                  </p>
                  <p>
                    → <strong>Étape 3:</strong> Validation par admin
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
