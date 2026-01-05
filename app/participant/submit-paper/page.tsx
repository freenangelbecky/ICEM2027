// app/participant/submit-paper/page.tsx - TEMPLATE CORRECT
"use client"

import type React from "react"
import { useState, useEffect, ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Upload, Loader, Plus, FileCheck, AlertCircle, X } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import AuthGuard from "@/components/authguard";


interface ParticipantDashboardProps {
  children: ReactNode;
}

interface CoAuthor {
  name: string
  email: string
  affiliation: string
}

export default function SubmitPaperPage({
  children,
}: ParticipantDashboardProps) {
  const [acceptedAbstracts, setAcceptedAbstracts] = useState<any[]>([])
  const [selectedAbstract, setSelectedAbstract] = useState("")
  const [titre, setTitre] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([])
  const [newCoAuthor, setNewCoAuthor] = useState<CoAuthor>({
    name: "",
    email: "",
    affiliation: "",
  })
  
  const [loading, setLoading] = useState(true)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [error, setError] = useState("")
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
        setTitre(abstract.titre)
        if (abstract.coauthors && abstract.coauthors.length > 0) {
          setCoAuthors(abstract.coauthors)
        }
      }
    }
  }, [selectedAbstract, acceptedAbstracts])

  const fetchAcceptedAbstracts = async () => {
    try {
      const token = localStorage.getItem("token")
      const userData = JSON.parse(localStorage.getItem("user") || "{}")

      const response = await fetch("/api/participant/abstracts", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Email': userData.email,
        },
      })

      if (response.ok) {
        const data = await response.json()
        const accepted = data.filter((a: any) => a.status === "accepte" && a.isMainAuthor)
        setAcceptedAbstracts(accepted)
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les résumés",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type !== "application/pdf") {
        setError("Seuls les fichiers PDF sont acceptés")
        return
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("Le fichier ne doit pas dépasser 10 MB")
        return
      }
      setFile(selectedFile)
      setError("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitLoading(true)
    setError("")

    if (!selectedAbstract) {
      setError("Sélectionnez un résumé accepté")
      setSubmitLoading(false)
      return
    }

    if (!titre.trim()) {
      setError("Le titre est requis")
      setSubmitLoading(false)
      return
    }

    if (!file) {
      setError("Le fichier PDF est requis")
      setSubmitLoading(false)
      return
    }

    try {
      const formData = new FormData()
      formData.append("abstract_id", selectedAbstract)
      formData.append("titre", titre)
      formData.append("file", file)

      const token = localStorage.getItem("token")
      const userData = JSON.parse(localStorage.getItem("user") || "{}")

      const response = await fetch("/api/participant/full-papers", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-User-Email': userData.email,
        },
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "✅ Article soumis avec succès !",
          description: "Votre article complet a été reçu.",
        })
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 1000)
      } else {
        setError(data.message || "Erreur lors de la soumission")
        toast({
          title: "Erreur",
          description: data.message || "Impossible de soumettre l'article",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      setError("Erreur de connexion au serveur")
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      })
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-gray-50">
      <Navbar role="participant" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Soumettre un article complet
              </CardTitle>
              <CardDescription>Soumettez votre article pour un résumé accepté</CardDescription>
            </CardHeader>
            <CardContent>
              {acceptedAbstracts.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun résumé accepté</h3>
                  <p className="text-sm text-gray-500 mb-6">
                    Vous devez avoir un résumé accepté pour soumettre un article
                  </p>
                  <Button onClick={() => router.push("/participant/dashboard")}>
                    Retour à l'Accueil
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label>Résumé accepté *</Label>
                    <Select value={selectedAbstract} onValueChange={setSelectedAbstract} required>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Sélectionnez un résumé" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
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
                    <Label>Upload PDF *</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <label className="cursor-pointer block">
                        <span className="text-lg font-medium text-blue-600 hover:underline">
                          {file ? `✓ ${file.name}` : "Cliquez pour uploader"}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept="application/pdf"
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-2">PDF uniquement (Max 10 MB)</p>
                      {file && (
                        <Badge className="mt-2">
                          <FileCheck className="w-3 h-3 mr-1" />
                          Prêt
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button type="submit" className="flex-1" disabled={submitLoading || !file}>
                      {submitLoading ? "Envoi..." : "Soumettre"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => router.push("/participant/dashboard")}
                    >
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
    {children}
        </AuthGuard>
  )
} // ✅ Accolade finale du composant