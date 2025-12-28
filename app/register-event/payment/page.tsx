"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileCheck, AlertCircle } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { ParticipantNavbar } from "@/components/participant-navbar"

export default function PaymentUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [typePreuve, setTypePreuve] = useState("bon_commande")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const registrationId = searchParams.get("registration_id")

  useEffect(() => {
    if (!registrationId) {
      router.push("/register-event")
    }
  }, [registrationId, router])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !registrationId) {
      setError("Veuillez sélectionner un fichier")
      return
    }

    setLoading(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("registrationId", registrationId)
      formData.append("typePreuve", typePreuve)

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
        setError(data.message || "Erreur lors du téléchargement")
      }
    } catch (err) {
      setError("Erreur de connexion au serveur")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ParticipantNavbar />
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-6 w-6" />
              Télécharger la preuve de paiement
            </CardTitle>
            <CardDescription>Complétez votre inscription en téléchargeant la preuve de votre paiement</CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <Alert className="border-green-200 bg-green-50">
                <FileCheck className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Preuve de paiement téléchargée avec succès ! Veuillez attendre la validation par l'administrateur.
                  Vous serez redirigé dans quelques secondes...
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

                <div className="space-y-4">
                  <h3 className="font-semibold">Type de preuve</h3>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="bon_commande"
                        checked={typePreuve === "bon_commande"}
                        onChange={(e) => setTypePreuve(e.target.value)}
                        className="h-4 w-4"
                      />
                      <span>Bon de commande</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="recu_virement"
                        checked={typePreuve === "recu_virement"}
                        onChange={(e) => setTypePreuve(e.target.value)}
                        className="h-4 w-4"
                      />
                      <span>Reçu de virement</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="facture"
                        checked={typePreuve === "facture"}
                        onChange={(e) => setTypePreuve(e.target.value)}
                        className="h-4 w-4"
                      />
                      <span>Facture</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="autre"
                        checked={typePreuve === "autre"}
                        onChange={(e) => setTypePreuve(e.target.value)}
                        className="h-4 w-4"
                      />
                      <span>Autre</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Télécharger le fichier</h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <label className="cursor-pointer">
                      <span className="text-blue-600 hover:underline">Cliquez pour sélectionner un fichier</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        required
                      />
                    </label>
                    <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG, DOC (Max 10 MB)</p>
                  </div>

                  {file && (
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-600">{(file.size / 1024).toFixed(2)} KB</p>
                      </div>
                      <Badge variant="outline">✓ Sélectionné</Badge>
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">ℹ️ Information importante</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Le fichier doit clairement montrer le montant du paiement</li>
                    <li>• La date du paiement doit être visible</li>
                    <li>• Votre nom ou numéro de référence doit apparaître sur le document</li>
                    <li>• Votre inscription sera validée après vérification par l'administrateur</li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={loading || !file}>
                    {loading ? "Téléchargement..." : "Télécharger et confirmer"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    Annuler
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
