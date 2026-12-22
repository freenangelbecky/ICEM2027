"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import AuthGuard from "@/components/authguard";
import { useI18n } from "@/lib/i18n"

export default function EditProfilePage() {
  const { t } = useI18n()
  const [user, setUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    institution: "",
    titre: "professeur", // Updated default value to be a non-empty string
    telephone: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/auth/login")
      return
    }

    try {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setFormData({
        nom: parsedUser.nom || "",
        prenom: parsedUser.prenom || "",
        email: parsedUser.email || "",
        institution: parsedUser.institution || "",
        titre: parsedUser.titre || "",
        telephone: parsedUser.telephone || "",
      })
    } catch (error) {
      console.error("Erreur parsing user:", error)
      router.push("/auth/login")
    }
  }, [router])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess(false)

    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setError(t("Session expirée. Veuillez vous reconnecter."))
        router.push("/auth/login")
        return
      }

      const response = await fetch("/api/participant/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        // Mettre à jour le localStorage
        const updatedUser = { ...user, ...formData }
        localStorage.setItem("user", JSON.stringify(updatedUser))
        setUser(updatedUser)
        setSuccess(true)
        setTimeout(() => {
          router.push("/participant/dashboard")
        }, 2000)
      } else {
        setError(t(data.message || "Erreur lors de la mise à jour du profil"))
      }
    } catch (err) {
      console.error("Erreur:", err)
      setError(t("Erreur de connexion au serveur") + ": " + String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthGuard>
      <Navbar role="participant" />
      <div className="min-h-screen bg-mist py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t("Modifier mon profil")}</CardTitle>
              <CardDescription>{t("Mettez à jour vos informations personnelles")}</CardDescription>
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
                      
                      {t("Profil mis à jour avec succès ! Redirection en cours...")}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nom">{t("Nom *")}</Label>
                    <Input
                      id="nom"
                      value={formData.nom}
                      onChange={(e) => handleChange("nom", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prenom">{t("Prénom *")}</Label>
                    <Input
                      id="prenom"
                      value={formData.prenom}
                      onChange={(e) => handleChange("prenom", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{t("Email *")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className="bg-gray-100 cursor-not-allowed"
                  />
                  <p className="text-sm text-gray-600">{t("L'email ne peut pas être modifié")}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="institution">{t("Institution *")}</Label>
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) => handleChange("institution", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="titre">{t("Titre/Fonction")}</Label>
                  <Select value={formData.titre} onValueChange={(value) => handleChange("titre", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("Sélectionnez votre titre")} />
                    </SelectTrigger>
                    <SelectContent className="bg-white rounded-md shadow-lg">
                      <SelectItem value="Enseignant-Chercheur">
                                            
                                            {t("Enseignant-Chercheur")}
                                          </SelectItem>
                                          <SelectItem value="Doctorant">{t("Doctorant")}</SelectItem>
                                          <SelectItem value="Étudiant">{t("Étudiant")}</SelectItem>
                                          <SelectItem value="Professionnel">{t("Professionnel")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telephone">{t("Téléphone")}</Label>
                    <Input
                      id="telephone"
                      value={formData.telephone}
                      onChange={(e) => handleChange("telephone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? t("Mise à jour...") : t("Enregistrer les modifications")}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    
                    {t("Annuler")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}
