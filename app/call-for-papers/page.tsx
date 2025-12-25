"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileText, Loader } from "lucide-react"
import { ParticipantNavbar } from "@/components/participant-navbar"

export default function CallForPapersPage() {
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      const response = await fetch("/api/public/content/call-for-papers")
      if (response.ok) {
        const data = await response.json()
        setContent(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  const displayContent = content || {
    theme: "L'Économie Post-Pandémie : Défis et Opportunités",
    axes: [
      "Économie post-COVID et reprise économique",
      "Transformation digitale et innovation",
      "Développement durable et économie verte",
      "Économie sociale et solidaire",
      "Finance islamique et fintech",
      "Commerce international et géopolitique",
    ],
    types: [
      { title: "Communications orales", desc: "Présentation de 20 minutes + 10 minutes de questions" },
      { title: "Posters", desc: "Présentation visuelle lors de la session poster" },
      { title: "Tables rondes", desc: "Débats thématiques avec plusieurs intervenants" },
      { title: "Ateliers", desc: "Sessions interactives et participatives" },
    ],
    modalites: [
      "Résumé : 300-500 mots",
      "Mots-clés : 3-5 termes",
      "Axes thématiques : Sélectionner 1 ou 2 axes",
      "Format : PDF ou Word",
      "Langue : Français ou Anglais",
    ],
  }

  return (
    <>
      <ParticipantNavbar />
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Link
            href="/participant/dashboard"
            className="inline-flex items-center gap-2 text-blue-600 hover:underline mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Date limite</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">15 Mars 2024</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Notification</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">30 Mars 2024</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Colloque</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">25-26 Mai</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Appel à Communications
              </CardTitle>
              <CardDescription>Colloque National d'Économie 2024</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Thème principal</h3>
                <p className="text-gray-700">
                  <strong>{displayContent.theme}</strong>
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Axes thématiques</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {(displayContent.axes || []).map((axe: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Badge variant="outline">{idx + 1}</Badge>
                      <span>{axe}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Types de contributions</h3>
                <ul className="space-y-2 text-gray-700">
                  {(displayContent.types || []).map((type: any, idx: number) => (
                    <li key={idx}>
                      • <strong>{type.title}:</strong> {type.desc}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Modalités de soumission</h3>
                <ul className="space-y-2 text-gray-700">
                  {(displayContent.modalites || []).map((modalite: string, idx: number) => (
                    <li key={idx}>• {modalite}</li>
                  ))}
                </ul>
              </div>

              <Link href="/submit-abstract">
                <Button size="lg" className="w-full">
                  Soumettre mon résumé
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
