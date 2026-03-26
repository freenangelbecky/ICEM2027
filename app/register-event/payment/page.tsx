"use client"

import type React from "react"
import { useState, useEffect, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileCheck, AlertCircle, CheckCircle, Info } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import AuthGuard from "@/components/authguard";

interface ParticipantDashboardProps {
  children: ReactNode;
}

export default function PaymentUploadPage({
  children,
}: ParticipantDashboardProps) {
  const [file, setFile] = useState<File | null>(null)
  const [typePreuve, setTypePreuve] = useState<"bon_commande" | "recu_virement" | "especes">("bon_commande")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [registrationInfo, setRegistrationInfo] = useState<any>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const registrationId = searchParams.get("registration_id")

  useEffect(() => {
    if (!registrationId) {
      setError("ID d'inscription manquant. Veuillez d'abord compléter votre inscription.")
      return
    }
    fetchRegistrationInfo()
  }, [registrationId])

  const fetchRegistrationInfo = async () => {
    try {
      const response = await fetch("/api/participant/registration", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "X-User-Email": JSON.parse(localStorage.getItem("user") || "{}").email,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setRegistrationInfo(data)
      }
    } catch (error) {
      console.error("Erreur chargement inscription:", error)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFile = e.target.files[0]
      // Vérifier la taille (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("Le fichier ne doit pas dépasser 10 MB")
        return
      }
      setFile(selectedFile)
      setError("")
    }
  }

  // Empêcher la navigation vers l'arrière (back button) et la fermeture sans avoir choisi le paiement
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault()
      // Rediriger vers la page de paiement si l'utilisateur essaie de revenir
      window.history.pushState(null, "", window.location.href)
      setError("Veuillez compléter le choix du mode de paiement avant de quitter")
    }

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Afficher une confirmation si l'utilisateur essaie de quitter sans avoir choisi le paiement
      if (!typePreuve && !success) {
        e.preventDefault()
        e.returnValue = ""
      }
    }

    window.addEventListener("popstate", handlePopState)
    window.addEventListener("beforeunload", handleBeforeUnload)
    // Empêcher le retour initial
    window.history.pushState(null, "", window.location.href)

    return () => {
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [typePreuve, success])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!registrationId) {
      setError("ID d'inscription manquant")
      setLoading(false)
      return
    }

    try {
      const formData = new FormData()
      formData.append("registrationId", registrationId)
      formData.append("typePreuve", typePreuve)
      
      // Fichier optionnel
      if (file) {
        formData.append("file", file)
      }

      const response = await fetch("/api/participant/payment/upload", {
        method: "POST",
        headers: {
  Authorization: `Bearer ${localStorage.getItem("token")}`,
  "X-User-Email": JSON.parse(localStorage.getItem("user") || "{}").email,
},

        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 3000)
      } else {
        setError(data.message || "Erreur lors de la confirmation")
      }
    } catch (err) {
      setError("Erreur de connexion au serveur")
    } finally {
      setLoading(false)
    }
  }

  // Si pas de registration_id, afficher erreur
  if (!registrationId) {
    return (
      <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <Navbar role="participant" />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              ID d'inscription manquant. Veuillez d'abord compléter votre inscription au colloque.
            </AlertDescription>
          </Alert>
          <div className="mt-4 text-center">
            <Button onClick={() => router.push("/register-event")}>
              Aller à l'inscription
            </Button>
          </div>
        </div>
      </div>
      {children}
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-gray-50">
      <Navbar role="participant" />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-6 w-6" />
              Confirmer votre paiement
            </CardTitle>
            <CardDescription>
              Complétez votre inscription en confirmant votre paiement
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Info inscription */}
            {registrationInfo && (
              <Alert className="mb-6 border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>Type de participation :</strong> {registrationInfo.type_participation}<br />
                  <strong>Montant :</strong> {registrationInfo.montant} 
                </AlertDescription>
              </Alert>
            )}

            {success ? (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  ✅ Paiement confirmé avec succès ! Veuillez attendre la validation par l'administrateur.
                  Redirection vers votre tableau de bord...
                </AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Type de preuve */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Mode de paiement</h3>
                  
                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                    <input
                      type="radio"
                      value="bon_commande"
                      checked={typePreuve === "bon_commande"}
                      onChange={(e) => setTypePreuve(e.target.value as "bon_commande")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">Bon de commande</span>

                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                    <input
                      type="radio"
                      value="recu_virement"
                      checked={typePreuve === "recu_virement"}
                      onChange={(e) => setTypePreuve(e.target.value as "recu_virement")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">Virement bancaire</span>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-green-500 has-[:checked]:bg-green-50">
                    <input
                      type="radio"
                      value="especes"
                      checked={typePreuve === "especes"}
                      onChange={(e) => setTypePreuve(e.target.value as "especes")}
                      className="h-4 w-4 text-green-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">Paiement en espèces</span>
                      
                    </div>
                  </label>
                </div>

                {/* Upload fichier */}
                {(
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">
                      Preuve de paiement <span className="text-sm font-normal text-gray-500">(optionnel)</span>
                    </h3>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <label className="cursor-pointer block">
                        <span className="text-blue-600 hover:underline font-medium">
                          {file ? "✓ Fichier sélectionné - Cliquer pour changer" : "Cliquez pour sélectionner un fichier (optionnel)"}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept=".pdf,.jpg,.jpeg,.png"
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG (Max 10 MB)</p>
                    </div>

                    {file && (
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div>
                          <p className="font-medium text-blue-900">{file.name}</p>
                          <p className="text-sm text-blue-700">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <Badge className="bg-blue-600">
                          <FileCheck className="h-3 w-3 mr-1" />
                          Prêt
                        </Badge>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={loading || !typePreuve}>
                    {loading ? "Confirmation..." : "Confirmer le paiement"}
                  </Button>
                  {/* Bouton Annuler désactivé jusqu'à ce qu'un mode de paiement soit choisi */}
                </div>
                
                {!typePreuve && (
                  <Alert className="mt-4 border-amber-200 bg-amber-50">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-800">
                      Vous devez choisir un mode de paiement pour continuer. Veuillez ne pas utiliser le bouton retour du navigateur.
                    </AlertDescription>
                  </Alert>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    {children}
    </AuthGuard>
  )
}