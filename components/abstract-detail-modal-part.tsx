"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"
import { useI18n } from "@/lib/i18n"

interface AbstractDetailModalProps {
  abstract: any
  isOpen: boolean
  onClose: () => void
}

export function AbstractDetailModal({ abstract, isOpen, onClose }: AbstractDetailModalProps) {
  const { t, locale } = useI18n()

  const [user, setUser] = useState<any>(null)

  useEffect(() => {
      const userData = localStorage.getItem("user")
      if (userData) {
        setUser(JSON.parse(userData))
      }
      
    }, [])
  if (!isOpen || !abstract) return null
    
  return (
<div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
  <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-2xl">{abstract.titre}</CardTitle>
            <CardDescription className="mt-2">
              <div className="space-y-1">
                <p>
                  <strong>{t("Auteur(s):")}</strong> {abstract.auteurs}
                </p>
                <p>
                  <strong>{t("Institution:")}</strong> {user.institution ?? t("Non spécifiée")}
                </p>
                <p>
                  <strong>{t("Pays:")}</strong> {user.pays ?? t("Non spécifié")}
                </p>
                
                <p>
                  <strong>{t("Co-auteurs:")}</strong> {" "}
  {Array.isArray(abstract?.coauthors) && abstract.coauthors.length > 0
    ? abstract.coauthors.map((ca: any) => ca.name).join(", ")
    : "Aucun"}
                </p>
              </div>
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <p>
                  <strong>{t("Statut:")}</strong> 
                
              <Badge
                variant={
                  abstract.status === "accepte" ? "default" : abstract.status === "refuse" ? "destructive" : "secondary"
                }
              >
                {abstract.status === "accepte" ? t("✓ Accepté") : abstract.status === "refuse" ? t("Refusé") : t("En attente")}
              </Badge>
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">{t("Résumé")}</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">{abstract.resume}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">{t("Mots-clés")}</h3>
            <div className="flex flex-wrap gap-2">
              {abstract.mots_cles?.split(",").map((mot: string, idx: number) => (
                <Badge key={idx} variant="outline">
                  {mot.trim()}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">{t("Date de soumission")}</p>
              <p className="font-medium">{new Date(abstract.created_at).toLocaleDateString(locale)}</p>
            </div>
            {abstract.date_modification && (
              <div>
                <p className="text-sm text-gray-600">{t("Dernière modification")}</p>
                <p className="font-medium">{new Date(abstract.date_modification).toLocaleDateString(locale)}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
