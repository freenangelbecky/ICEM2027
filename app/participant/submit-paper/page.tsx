"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Upload, CheckCircle, X, Loader, Plus } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { ParticipantNavbar } from "@/components/participant-navbar"
import { useToast } from "@/hooks/use-toast"

interface CoAuthor {
  name: string
  email: string
  affiliation: string
}

export default function SubmitPaperPage() {
  const [acceptedAbstracts, setAcceptedAbstracts] = useState([])
  const [selectedAbstract, setSelectedAbstract] = useState("")
  const [titre, setTitre] = useState("")
  const [fichierUrl, setFichierUrl] = useState("")
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([])
  const [newCoAuthor, setNewCoAuthor] = useState<CoAuthor>({
    name: "",
    email: "",
    affiliation: "",
  })
  
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  useEffect(() => {
    fetchAcceptedAbstracts()

    const abstractId = searchParams.get("abstract_id")
    if (abstractId) {
      setSelectedAbstract(abstractId)
    }
  }, [searchParams])

  useEffect(() => {
    if (selectedAbstract) {
      const abstract = acceptedAbstracts.find((a: any) => a.id === selectedAbstract)
      if (abstract) {
        setTitre((abstract as any).titre)
        // Load co-authors from abstract
        if ((abstract as any).coauthors && (abstract as any).coauthors.length > 0) {
          setCoAuthors((abstract as any).coauthors)
        }
      }
    }
  }, [selectedAbstract, acceptedAbstracts])

  const fetchAcceptedAbstracts = async () => {
    try {
      const response = await fetch("/api/participant/abstracts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        const accepted = data.filter((a: any) => a.status === "accepte" && a.isMainAuthor)
        setAcceptedAbstracts(accepted)
      }
    } catch (error) {
      console.error("Erreur:", error)
    }
    finally {      setLoading(false)
    }
  }
if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    )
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

    try {
      const response = await fetch("/api/participant/full-papers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          abstract_id: selectedAbstract,
          titre,
          fichier_url: fichierUrl,
          coAuthors, // Include co-authors
        }),
      })

      if (response.ok) {
        toast({
          title: "Article soumis avec succès",
          description: "Votre article complet a été soumis.",
        })
        router.push("/participant/dashboard")
      } else {
        const error = await response.json()
        toast({
          title: "Erreur",
          description: error.error || "Impossible de soumettre l'article",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ParticipantNavbar />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Soumettre un article complet
              </CardTitle>
              <CardDescription>Soumettez votre article complet pour un résumé accepté</CardDescription>
            </CardHeader>
            <CardContent>
              {acceptedAbstracts.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Aucun résumé accepté</p>
                  <p className="text-sm text-gray-500">
                    Vous devez être l'auteur principal d'un résumé accepté pour soumettre un article complet
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex gap-2 items-start">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-900">
                          Vous avez {acceptedAbstracts.length} résumé(s) accepté(s)
                        </p>
                        <p className="text-sm text-blue-700 mt-1">
                          Sélectionnez le résumé pour lequel vous souhaitez soumettre l'article complet
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="abstract">Résumé accepté *</Label>
                    <Select value={selectedAbstract} onValueChange={setSelectedAbstract} required >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un résumé" />
                      </SelectTrigger>
                      <SelectContent className="bg-white rounded-md shadow-lg">
                        {acceptedAbstracts.map((abstract: any) => (
                          <SelectItem key={abstract.id} value={abstract.id}>
                            {abstract.titre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="titre">Titre de l'article *</Label>
                    <Input
                      id="titre"
                      value={titre}
                      onChange={(e) => setTitre(e.target.value)}
                      placeholder="Titre de votre article complet"
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <Label>Co-auteurs</Label>
                    <p className="text-sm text-gray-500">
                      Les co-auteurs seront automatiquement chargés depuis votre résumé, mais vous pouvez les modifier.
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

                  <div className="space-y-2">
                    <Label htmlFor="fichier">URL du fichier *</Label>
                    <Input
                      id="fichier"
                      value={fichierUrl}
                      onChange={(e) => setFichierUrl(e.target.value)}
                      placeholder="https://drive.google.com/... ou autre lien"
                      required
                    />
                    <p className="text-sm text-gray-500">
                      Téléchargez votre article sur Google Drive, Dropbox ou un autre service et collez le lien ici
                    </p>
                  </div>

                  <div className="bg-gray-50 border rounded-lg p-4">
                    <h4 className="font-medium mb-2">Instructions</h4>
                    <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                      <li>L'article doit être au format PDF</li>
                      <li>La longueur recommandée est de 10-15 pages</li>
                      <li>Respectez les normes de citation académique</li>
                      <li>Incluez un résumé en français et en anglais</li>
                    </ul>
                  </div>

                  <div className="flex gap-4">
                    <Button type="submit" disabled={loading} className="flex-1">
                      <Upload className="h-4 w-4 mr-2" />
                      {loading ? "Envoi en cours..." : "Soumettre l'article"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => router.push("/participant/dashboard")}>
                      Annuler
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
