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

interface CoAuthor {
  name: string
  email: string
  affiliation: string
}

export default function SubmitAbstractPage() {
  const [formData, setFormData] = useState({
    titre: "",
    institution: "",
    axeThematique: "",
    typeContribution: "",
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
        setSuccess("Résumé soumis avec succès !")
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 2000)
      } else {
        setError(data.message || "Erreur lors de la soumission")
      }
    } catch (err) {
      setError("Erreur de connexion au serveur")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Soumission de Résumé</CardTitle>
            <CardDescription>Soumettez votre contribution pour le Colloque National d'Économie 2024</CardDescription>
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
                <Label htmlFor="titre">Titre de la communication *</Label>
                <Input
                  id="titre"
                  value={formData.titre}
                  onChange={(e) => handleChange("titre", e.target.value)}
                  placeholder="Titre de votre communication"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="institution">Institution d'affiliation *</Label>
                <Input
                  id="institution"
                  value={formData.institution}
                  onChange={(e) => handleChange("institution", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-4">
                <Label>Co-auteurs</Label>
                <p className="text-sm text-gray-500">
                  Ajoutez les co-auteurs avec leurs emails. S'ils créent un compte avec cet email, ils pourront voir ce
                  résumé.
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
                          placeholder="Nom complet"
                          value={newCoAuthor.name}
                          onChange={(e) => setNewCoAuthor({ ...newCoAuthor, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Input
                          type="email"
                          placeholder="Email"
                          value={newCoAuthor.email}
                          onChange={(e) => setNewCoAuthor({ ...newCoAuthor, email: e.target.value })}
                        />
                      </div>
                    </div>
                    <Input
                      placeholder="Institution (optionnel)"
                      value={newCoAuthor.affiliation}
                      onChange={(e) => setNewCoAuthor({ ...newCoAuthor, affiliation: e.target.value })}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddCoAuthor}
                      disabled={!newCoAuthor.name || !newCoAuthor.email}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Ajouter co-auteur
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Axe thématique *</Label>
                  <Select onValueChange={(value) => handleChange("axeThematique", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisissez un axe thématique" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="economie-post-covid">Économie post-COVID</SelectItem>
                      <SelectItem value="transformation-digitale">Transformation digitale</SelectItem>
                      <SelectItem value="developpement-durable">Développement durable</SelectItem>
                      <SelectItem value="economie-sociale">Économie sociale et solidaire</SelectItem>
                      <SelectItem value="finance-islamique">Finance islamique</SelectItem>
                      <SelectItem value="economie-internationale">Économie internationale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Type de contribution *</Label>
                  <Select onValueChange={(value) => handleChange("typeContribution", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type de contribution" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="communication-orale">Communication orale</SelectItem>
                      <SelectItem value="poster">Poster scientifique</SelectItem>
                      <SelectItem value="table-ronde">Table ronde</SelectItem>
                      <SelectItem value="atelier">Atelier thématique</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resume">Résumé (max 500 mots) *</Label>
                <Textarea
                  id="resume"
                  value={formData.resume}
                  onChange={(e) => handleChange("resume", e.target.value)}
                  placeholder="Résumé de votre communication..."
                  className="min-h-[200px]"
                  maxLength={3000}
                  required
                />
                <p className="text-sm text-gray-500">{formData.resume.length}/3000 caractères</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="motsCles">Mots-clés *</Label>
                <Input
                  id="motsCles"
                  value={formData.motsCles}
                  onChange={(e) => handleChange("motsCles", e.target.value)}
                  placeholder="Mots-clés séparés par des virgules"
                  required
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? "Soumission..." : "Soumettre le résumé"}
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
  )
}
