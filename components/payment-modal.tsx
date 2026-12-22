"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileCheck, AlertCircle, CheckCircle, Info, X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import { useI18n } from "@/lib/i18n"

interface PaymentModalProps {
  isOpen: boolean
  registrationId: string
  onClose?: () => void
  onSuccess?: () => void
}

export function PaymentModal({
  isOpen,
  registrationId,
  onClose,
  onSuccess,
}: PaymentModalProps) {
  const { t } = useI18n()
  const [file, setFile] = useState<File | null>(null)
  const [typePreuve, setTypePreuve] = useState<"bon_commande" | "recu_virement" | "especes" | "">("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [registrationInfo, setRegistrationInfo] = useState<any>(null)
const router = useRouter()
  // Charger les infos d'inscription quand la modale s'ouvre
  useEffect(() => {
    if (isOpen && registrationId) {
      fetchRegistrationInfo()
    }
  }, [isOpen, registrationId])

  const fetchRegistrationInfo = async () => {
    try {
      const response = await fetch(`/api/participant/registration?id=${registrationId}`, {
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
      setError(t("Impossible de charger les informations d'inscription"))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFile = e.target.files[0]
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError(t("Le fichier ne doit pas dépasser 10 MB"))
        return
      }
      setFile(selectedFile)
      setError("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Validation obligatoire du mode de paiement
    if (!typePreuve) {
      setError(t("Veuillez sélectionner un mode de paiement"))
      setLoading(false)
      return
    }

    if (!registrationId) {
      setError(t("ID d'inscription manquant"))
      setLoading(false)
      return
    }

    try {
      const formData = new FormData()
      formData.append("registrationId", registrationId)
      formData.append("typePreuve", typePreuve)

      if (file) {
        formData.append("file", file)
      }

      // Appel à votre endpoint existant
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
        
      } else {
        setError(t(data.message || "Erreur lors de la confirmation"))
      }
    } catch (err) {
      console.error("Erreur:", err)
      setError(t("Erreur de connexion au serveur"))
    } finally {
      setLoading(false)
    }
  }

  // La modale ne peut pas être fermée avec le X ou en cliquant dehors tant que le paiement n'est pas confirmé
  const canClose = false

  return (
    <Dialog
  open={isOpen}
  onOpenChange={(open) => {
    if (!canClose) return
    onClose?.()
  }}
>
      <DialogContent 
  className="max-w-2xl"
  onPointerDownOutside={(e) => {
    if (!canClose) e.preventDefault()
  }}
  onInteractOutside={(e) => {
    if (!canClose) e.preventDefault()
  }}
  onEscapeKeyDown={(e) => {
    if (!canClose) e.preventDefault()
  }}
>
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-6 w-6" />
            
            {t("Confirmer votre paiement")}
          </DialogTitle>
          {/* Le bouton X est désactivé tant que le paiement n'est pas confirmé */}
         
        </DialogHeader>

        <div className="space-y-6">
          {/* Info inscription */}
          {registrationInfo && (
            <Alert className="border-brand-200 bg-brand-50">
              <Info className="h-4 w-4 text-brand-600" />
              <AlertDescription className="text-brand-800">
                <strong>{t("Type de participation :")}</strong> {registrationInfo.type_participation}
                <br />
                <strong>{t("Montant :")}</strong> {registrationInfo.montant}
              </AlertDescription>
            </Alert>
          )}

          {success ? (
  <div className="space-y-4">
    <Alert className="border-green-200 bg-green-50">
      <CheckCircle className="h-4 w-4 text-brand-600" />
      <AlertDescription className="text-green-800">
        
        {t("✅ Paiement confirmé avec succès ! Votre inscription a été finalisée. Veuillez attendre la validation par l'administrateur.")}
      </AlertDescription>
    </Alert>

    <div className="flex justify-end">
      <Button
        type="button"
        onClick={() => {
          onClose?.()
          router.push("/participant/dashboard") 
        }}
      >
        
        {t("Aller au tableau de bord")}
      </Button>
    </div>
  </div>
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
                <h3 className="font-semibold text-lg">{t("Sélectionnez votre mode de paiement *")}</h3>

                <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                  <input
                    type="radio"
                    value="bon_commande"
                    checked={typePreuve === "bon_commande"}
                    onChange={(e) => setTypePreuve(e.target.value as "bon_commande")}
                    className="h-4 w-4 text-brand-600"
                    required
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
                    required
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
                    required
                  />
                  <div className="flex-1">
                    <span className="font-medium">{t("Paiement en espèces (sur place)")}</span>
                  </div>
                </label>
              </div>

              {/* Upload fichier */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">
                  
                  {t("Preuve de paiement")}{" "}<span className="text-sm font-normal text-gray-500">{t("(optionnel)")}</span>
                </h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-brand-400 transition-colors">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <label className="cursor-pointer block">
                    <span className="text-brand-600 hover:underline font-medium">
                      {file
                        ? t("✓ Fichier sélectionné - Cliquer pour changer")
                        : t("Cliquez pour sélectionner un fichier (optionnel)")}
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

              {!typePreuve && (
                <Alert className="border-amber-200 bg-amber-50">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    <strong>{t("Important :")}</strong> {" "}{t("Vous devez sélectionner un mode de paiement pour continuer. Cette fenêtre ne peut pas être fermée tant que vous n'avez pas confirmé votre paiement.")}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4">
                <Button 
                  type="submit" 
                  className="flex-1" 
                  disabled={loading || !typePreuve}
                >
                  {loading ? "Confirmation..." : t("Finaliser l'inscription")}
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}