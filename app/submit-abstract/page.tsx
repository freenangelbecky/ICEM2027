"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "next/navigation"
import { X, Plus } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useI18n } from "@/lib/i18n"

interface CoAuthor {
  name: string
  email: string
  affiliation: string
}

export default function SubmitAbstractPage() {
  const { t, c } = useI18n()
  const [formData, setFormData] = useState({
    titre: "",
    resume: "",
    motsCles: "",
  })

  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([])
  const [newCoAuthor, setNewCoAuthor] = useState<CoAuthor>({
    name: "",
    email: "",
    affiliation: "",
  })

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddCoAuthor = () => {
    if (newCoAuthor.name && newCoAuthor.email) {
      setCoAuthors([...coAuthors, newCoAuthor])
      setNewCoAuthor({ name: "", email: "", affiliation: "" })
    }
  }

  const handleRemoveCoAuthor = (index: number) => {
    setCoAuthors(coAuthors.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/abstracts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          ...formData,
          coAuthors, // Send co-authors array
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(t("Résumé soumis avec succès !"))
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 2000)
      } else {
        setError(t(data.message || "Erreur lors de la soumission"))
      }
    } catch (err) {
      setError(t("Erreur de connexion au serveur"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <><Navbar role="participant"/>
    <div className="min-h-screen bg-mist py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{t("Soumission de Résumé")}</CardTitle>
            <CardDescription>{t("Soumettez votre contribution pour")} {c.shortName} – {c.edition} – {c.title}</CardDescription>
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
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="titre">{t("Titre de la communication *")}</Label>
                <Input
                  id="titre"
                  value={formData.titre}
                  onChange={(e) => handleChange("titre", e.target.value)}
                  placeholder={t("Titre de votre communication")}
                  required />
              </div>



              <div className="space-y-4">
                <Label>{t("Co-auteurs")}</Label>
                <p className="text-sm text-red-500">
                  
                  {t("Veillez saisir des emails valides pour les co-auteurs. La création de comptes par ces derniers, leur permettra d'accéder à ce résumé.")}
                </p>

                {coAuthors.length > 0 && (
                  <div className="space-y-2">
                    {coAuthors.map((author, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{author.name}</p>
                          <p className="text-sm text-gray-600">{author.email}</p>
                          {author.affiliation && <p className="text-sm text-gray-500">{author.affiliation}</p>}
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveCoAuthor(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Card className="bg-gray-50">
                  <CardContent className="pt-6 space-y-3">
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <Input
                          placeholder={t("Nom complet")}
                          value={newCoAuthor.name}
                          onChange={(e) => setNewCoAuthor({ ...newCoAuthor, name: e.target.value })} />
                      </div>
                      <div>
                        <Input
                          type="email"
                          placeholder={t("Email")}
                          value={newCoAuthor.email}
                          onChange={(e) => setNewCoAuthor({ ...newCoAuthor, email: e.target.value })} />
                      </div>
                    </div>
                    <Input
                      placeholder={t("Institution (optionnel)")}
                      value={newCoAuthor.affiliation}
                      onChange={(e) => setNewCoAuthor({ ...newCoAuthor, affiliation: e.target.value })} />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddCoAuthor}
                      disabled={!newCoAuthor.name || !newCoAuthor.email}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      
                      {t("Ajouter co-auteur")}
                    </Button>
                  </CardContent>
                </Card>
              </div>



              <div className="space-y-2">
                <Label htmlFor="resume">{t("Résumé (250 mots maximum, Times New Roman 12, interligne simple — problématique, cadre théorique, méthodologie et principaux résultats attendus) *")}</Label>
                <Textarea
                  id="resume"
                  value={formData.resume}
                  onChange={(e) => handleChange("resume", e.target.value)}
                  placeholder={t("Résumé de votre communication...")}
                  className="min-h-[200px]"
                  maxLength={3000}
                  required />
                <p className="text-sm text-gray-500">{formData.resume.length}{t("/3000 caractères")}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="motsCles">{t("Mots-clés *")}</Label>
                <Input
                  id="motsCles"
                  value={formData.motsCles}
                  onChange={(e) => handleChange("motsCles", e.target.value)}
                  placeholder={t("Mots-clés séparés par des virgules")}
                  required />
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? "Soumission..." : t("Soumettre le résumé")}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  
                  {t("Annuler")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div></>
  )
}
