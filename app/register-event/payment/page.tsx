"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileCheck, AlertCircle, CheckCircle, Info } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import AuthGuard from "@/components/authguard";
import { useI18n } from "@/lib/i18n"

export default function PaymentUploadPage() {
  const { t } = useI18n()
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
      setError(t("ID d'inscription manquant. Veuillez d'abord compléter votre inscription."))
      return
    }
    fetchRegistrationInfo()
  }, [registrationId])

  const fetchRegistrationInfo = async () => {
    try {
      const response = await fetch("/api/participant/registration", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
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
        setError(t("Le fichier ne doit pas dépasser 10 MB"))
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
      setError(t("Veuillez compléter le choix du mode de paiement avant de quitter"))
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
      setError(t("ID d'inscription manquant"))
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
        setError(t(data.message || "Erreur lors de la confirmation"))
      }
    } catch (err) {
      setError(t("Erreur de connexion au serveur"))
    } finally {
      setLoading(false)
    }
  }

  // Si pas de registration_id, afficher erreur
  if (!registrationId) {
    return (
      <AuthGuard>
      <div className="min-h-screen bg-mist">
        <Navbar role="participant" />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              
              {t("ID d'inscription manquant. Veuillez d'abord compléter votre inscription au colloque.")}
            </AlertDescription>
          </Alert>
          <div className="mt-4 text-center">
            <Button onClick={() => router.push("/register-event")}>
              
              {t("Aller à l'inscription")}
            </Button>
          </div>
        </div>
      </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-mist">
      <Navbar role="participant" />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-6 w-6" />
              
              {t("Confirmer votre paiement")}
            </CardTitle>
            <CardDescription>
              
              {t("Complétez votre inscription en confirmant votre paiement")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Info inscription */}
            {registrationInfo && (
              <Alert className="mb-6 border-brand-200 bg-brand-50">
                <Info className="h-4 w-4 text-brand-600" />
                <AlertDescription className="text-brand-800">
                  <strong>{t("Type de participation :")}</strong> {registrationInfo.type_participation}<br />
                  <strong>{t("Montant :")}</strong> {registrationInfo.montant} 
                </AlertDescription>
              </Alert>
            )}

            {success ? (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-brand-600" />
                <AlertDescription className="text-green-800">
                  
                  {t("✅ Paiement confirmé avec succès ! Veuillez attendre la validation par l'administrateur. Redirection vers votre tableau de bord...")}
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
                  <h3 className="font-semibold text-lg">{t("Mode de paiement")}</h3>
                  
                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                    <input
                      type="radio"
                      value="bon_commande"
                      checked={typePreuve === "bon_commande"}
                      onChange={(e) => setTypePreuve(e.target.value as "bon_commande")}
                      className="h-4 w-4 text-brand-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">{t("Bon de commande")}</span>

                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                    <input
                      type="radio"
                      value="recu_virement"
                      checked={typePreuve === "recu_virement"}
                      onChange={(e) => setTypePreuve(e.target.value as "recu_virement")}
                      className="h-4 w-4 text-brand-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">{t("Virement bancaire")}</span>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-green-500 has-[:checked]:bg-green-50">
                    <input
                      type="radio"
                      value="especes"
                      checked={typePreuve === "especes"}
                      onChange={(e) => setTypePreuve(e.target.value as "especes")}
                      className="h-4 w-4 text-brand-600"
                    />
                    <div className="flex-1">
                      <span className="font-medium">{t("Paiement en espèces")}</span>
                      
                    </div>
                  </label>
                </div>

                {/* Upload fichier */}
                {(
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">
                      
                      {t("Preuve de paiement")}{" "}<span className="text-sm font-normal text-gray-500">{t("(optionnel)")}</span>
                    </h3>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-brand-400 transition-colors">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <label className="cursor-pointer block">
                        <span className="text-brand-600 hover:underline font-medium">
                          {file ? t("✓ Fichier sélectionné - Cliquer pour changer") : t("Cliquez pour sélectionner un fichier (optionnel)")}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept=".pdf,.jpg,.jpeg,.png"
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-2">{t("PDF, JPG, PNG (Max 10 MB)")}</p>
                    </div>

                    {file && (
                      <div className="flex items-center justify-between p-4 bg-brand-50 rounded-lg border border-brand-200">
                        <div>
                          <p className="font-medium text-brand-900">{file.name}</p>
                          <p className="text-sm text-brand-700">{(file.size / 1024).toFixed(1)} {" "}{t("KB")}</p>
                        </div>
                        <Badge className="bg-brand-600">
                          <FileCheck className="h-3 w-3 mr-1" />
                          
                          {t("Prêt")}
                        </Badge>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={loading || !typePreuve}>
                    {loading ? "Confirmation..." : t("Confirmer le paiement")}
                  </Button>
                  {/* Bouton Annuler désactivé jusqu'à ce qu'un mode de paiement soit choisi */}
                </div>
                
                {!typePreuve && (
                  <Alert className="mt-4 border-amber-200 bg-amber-50">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-800">
                      
                      {t("Vous devez choisir un mode de paiement pour continuer. Veuillez ne pas utiliser le bouton retour du navigateur.")}
                    </AlertDescription>
                  </Alert>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </AuthGuard>
  )
}