// app/participant/submit-paper/page.tsx - TEMPLATE CORRECT
"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { useI18n } from "@/lib/i18n"


interface CoAuthor {
  name: string
  email: string
  affiliation: string
}

export default function SubmitPaperPage() {
  const { t } = useI18n()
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

      const response = await fetch("/api/participant/abstracts", {
        headers: {
          'Authorization': `Bearer ${token}`,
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
        title: t("Erreur"),
        description: t("Impossible de charger les résumés"),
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
        setError(t("Seuls les fichiers PDF sont acceptés"))
        return
      }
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
    setSubmitLoading(true)
    setError("")

    if (!selectedAbstract) {
      setError(t("Sélectionnez un résumé accepté"))
      setSubmitLoading(false)
      return
    }

    if (!titre.trim()) {
      setError(t("Le titre est requis"))
      setSubmitLoading(false)
      return
    }

    if (!file) {
      setError(t("Le fichier PDF est requis"))
      setSubmitLoading(false)
      return
    }

    try {
      const formData = new FormData()
      formData.append("abstract_id", selectedAbstract)
      formData.append("titre", titre)
      formData.append("file", file)

      const token = localStorage.getItem("token")

      const response = await fetch("/api/participant/full-papers", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: t("✅ Article soumis avec succès !"),
          description: t("Votre article complet a été reçu."),
        })
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 1000)
      } else {
        setError(t(data.message || "Erreur lors de la soumission"))
        toast({
          title: t("Erreur"),
          description: t(data.message || "Impossible de soumettre l'article"),
          variant: "destructive",
        })
      }
    } catch (error: any) {
      setError(t("Erreur de connexion au serveur"))
      toast({
        title: t("Erreur"),
        description: t(error.message || "Une erreur est survenue"),
        variant: "destructive",
      })
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-mist flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    )
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-mist">
      <Navbar role="participant" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                
                {t("Soumettre un article complet")}
              </CardTitle>
              <CardDescription>{t("Soumettez votre article pour un résumé accepté")}</CardDescription>
            </CardHeader>
            <CardContent>
              {acceptedAbstracts.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{t("Aucun résumé accepté")}</h3>
                  <p className="text-sm text-gray-500 mb-6">
                    
                    {t("Vous devez avoir un résumé accepté pour soumettre un article")}
                  </p>
                  <Button onClick={() => router.push("/participant/dashboard")}>
                    
                    {t("Retour à l'Accueil")}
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
                    <Label>{t("Résumé accepté *")}</Label>
                    <Select value={selectedAbstract} onValueChange={setSelectedAbstract} required>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder={t("Sélectionnez un résumé")} />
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
                    <Label htmlFor="titre">{t("Titre de l'article *")}</Label>
                    <Input
                      id="titre"
                      value={titre}
                      onChange={(e) => setTitre(e.target.value)}
                      placeholder={t("Titre de votre article complet")}
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <Label>{t("Upload PDF *")}</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <label className="cursor-pointer block">
                        <span className="text-lg font-medium text-brand-600 hover:underline">
                          {file ? `✓ ${file.name}` : t("Cliquez pour uploader")}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept="application/pdf"
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-2">{t("PDF uniquement (Max 10 MB)")}</p>
                      {file && (
                        <Badge className="mt-2">
                          <FileCheck className="w-3 h-3 mr-1" />
                          
                          {t("Prêt")}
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
                      
                      {t("Annuler")}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
        </AuthGuard>
  )
} // ✅ Accolade finale du composant