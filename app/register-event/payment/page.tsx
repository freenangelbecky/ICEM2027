"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Upload, FileCheck, AlertCircle, CheckCircle } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"

export default function PaymentUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [typePreuve, setTypePreuve] = useState<"bon_commande" | "recu_virement" | "espece" | "sans_fichier">("bon_commande")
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
      setError("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!registrationId) {
      router.push("/register-event")
      return
    }

    try {
      const formData = new FormData()
      formData.append("registrationId", registrationId)
      formData.append("typePreuve", typePreuve)
      
      // Fichier optionnel
      if (file && typePreuve !== "sans_fichier") {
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
        setError(data.message || "Erreur lors de la confirmation")
      }
    } catch (err) {
      setError("Erreur de connexion au serveur")
    } finally {
      setLoading(false)
    }
  }

  const isFileRequired = typePreuve !== "sans_fichier"

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="participant" />
      <div className="container mx-auto px-4 py-8">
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
            {success ? (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Paiement confirmé avec succès ! Veuillez attendre la validation par l'administrateur.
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

                {/* Type de preuve */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Type de paiement</h3>
                  
                    <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        value="bon_commande"
                        checked={typePreuve === "bon_commande"}
                        onChange={(e) => setTypePreuve(e.target.value as "bon_commande")}
                        className="h-4 w-4 text-blue-600"
                      />
                      <span>Bon de commande</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        value="recu_virement"
                        checked={typePreuve === "recu_virement"}
                        onChange={(e) => setTypePreuve(e.target.value as "recu_virement")}
                        className="h-4 w-4 text-blue-600"
                      />
                      <span>Virement bancaire</span>
                    </label>
                    
                    
                    
                    <label className="flex items-center gap-3 p-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors md:col-span-2">
                      <input
                        type="radio"
                        value="sans_fichier"
                        checked={typePreuve === "sans_fichier"}
                        onChange={(e) => setTypePreuve(e.target.value as "sans_fichier")}
                        className="h-4 w-4 text-green-600"
                      />
                      <span>
                        Espèce (paiement sur place)
                      </span>
                    </label>
                  
                </div>

                {/* Upload fichier (optionnel) */}
                {isFileRequired && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Preuve de paiement (optionnel)</h3>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <label className="cursor-pointer block">
                        <span className="text-blue-600 hover:underline font-medium">
                          {file ? "Changer le fichier" : "Cliquez pour sélectionner (optionnel)"}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG, DOC (Max 10 MB)</p>
                    </div>

                    {file && (
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border">
                        <div>
                          <p className="font-medium text-blue-900">{file.name}</p>
                          <p className="text-sm text-blue-700">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <Badge variant="outline" className="border-blue-300 text-blue-700">
                          ✓ Prêt
                        </Badge>
                      </div>
                    )}
                  </div>
                )}

                {/* Instructions */}
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                  <h4 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                    ℹ️ Instructions
                  </h4>
                  <div className="text-sm text-amber-800 space-y-1">
                    {isFileRequired ? (
                      <>
                        <p>• Joignez une preuve claire (bon de commande, reçu virement)</p>
                        <p>• Le fichier doit montrer montant, date et votre nom</p>
                      </>
                    ) : (
                      <p>• Vous confirmez avoir payé ou payer sur place</p>
                    )}
                    <p>• Validation manuelle par l'administrateur (24-48h)</p>
                    <p>• Vous recevrez une confirmation par email</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Confirmation..." : "Confirmer le paiement"}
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
