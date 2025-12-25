"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "next/navigation"
import { AdminNavbar } from "@/components/admin-navbar"

export default function CallForPapersPage() {
  const [formData, setFormData] = useState({
    theme: "",
    dateDebut: "",
    dateFin: "",
    dateNotification: "",
    axesThematiques: "",
    typesContributions: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchCallData()
  }, [])

  const fetchCallData = async () => {
    try {
      const response = await fetch("/api/admin/call-for-papers", {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || localStorage.getItem("token")}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setFormData({
          theme: data.theme || "",
          dateDebut: data.date_debut || "",
          dateFin: data.date_fin || "",
          dateNotification: data.date_notification || "",
          axesThematiques: data.axes_thematiques || "",
          typesContributions: data.types_contributions || "",
        })
      }
    } catch (error) {
      console.error("Erreur:", error)
      setError("Erreur de connexion au serveur")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccess(false)

    try {
      const response = await fetch("/api/admin/call-for-papers", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_ADMIN_TOKEN || localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          router.push("/admin/dashboard")
        }, 2000)
      } else {
        setError(data.message || "Erreur lors de la sauvegarde")
      }
    } catch (err) {
      console.error("Erreur:", err)
      setError("Erreur de connexion au serveur")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Chargement...</p>
      </div>
    )
  }

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Gérer l'appel à communications</CardTitle>
              <CardDescription>Modifiez les paramètres de l'appel à contributions</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert className="border-green-200 bg-green-50">
                    <AlertDescription className="text-green-800">
                      Appel à communications mis à jour avec succès !
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="theme">Thème principal *</Label>
                  <Input
                    id="theme"
                    value={formData.theme}
                    onChange={(e) => handleChange("theme", e.target.value)}
                    placeholder="Ex: L'Économie Post-Pandémie..."
                    required
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateDebut">Date limite de soumission *</Label>
                    <Input
                      id="dateDebut"
                      type="date"
                      value={formData.dateDebut}
                      onChange={(e) => handleChange("dateDebut", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateNotification">Date de notification *</Label>
                    <Input
                      id="dateNotification"
                      type="date"
                      value={formData.dateNotification}
                      onChange={(e) => handleChange("dateNotification", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateFin">Date limite inscription *</Label>
                    <Input
                      id="dateFin"
                      type="date"
                      value={formData.dateFin}
                      onChange={(e) => handleChange("dateFin", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="axesThematiques">Axes thématiques (un par ligne)</Label>
                  <Textarea
                    id="axesThematiques"
                    value={formData.axesThematiques}
                    onChange={(e) => handleChange("axesThematiques", e.target.value)}
                    className="min-h-[150px]"
                    placeholder="Économie post-COVID&#10;Transformation digitale&#10;Développement durable..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typesContributions">Types de contributions (un par ligne)</Label>
                  <Textarea
                    id="typesContributions"
                    value={formData.typesContributions}
                    onChange={(e) => handleChange("typesContributions", e.target.value)}
                    className="min-h-[150px]"
                    placeholder="Communication orale&#10;Poster scientifique&#10;Table ronde..."
                  />
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={saving} className="flex-1">
                    {saving ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    Annuler
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
