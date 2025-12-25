"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader } from "lucide-react"
import { ParticipantNavbar } from "@/components/participant-navbar"

export default function ProgramPage() {
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      const response = await fetch("/api/public/content/program")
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
    day1: [
      { time: "09:00 - 10:00", title: "Cérémonie d'ouverture et discours inaugural" },
      { time: "10:00 - 12:00", title: "Session plénière : Les défis économiques post-pandémie" },
      { time: "12:00 - 13:30", title: "Pause déjeuner" },
      { time: "13:30 - 15:30", title: "Communications orales (Axe 1)" },
      { time: "16:00 - 18:00", title: "Posters scientifiques" },
    ],
    day2: [
      { time: "09:00 - 11:00", title: "Communications orales (Axe 2)" },
      { time: "11:00 - 11:30", title: "Pause café" },
      { time: "11:30 - 13:00", title: "Table ronde : Perspectives futures" },
      { time: "13:00 - 14:00", title: "Déjeuner de clôture" },
      { time: "14:00 - 14:30", title: "Cérémonie de clôture et remise de certificats" },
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

          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Programme du Colloque</CardTitle>
              <CardDescription>25-26 Mai 2024 | Université Hassan II, Casablanca</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold mb-4">25 Mai 2024 - Jour 1</h3>
                  <div className="space-y-3">
                    {(displayContent.day1 || []).map((session: any, idx: number) => (
                      <div key={idx} className="border-l-4 border-blue-600 pl-4 py-2">
                        <p className="font-medium">{session.time}</p>
                        <p className="text-gray-600">{session.title}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4">26 Mai 2024 - Jour 2</h3>
                  <div className="space-y-3">
                    {(displayContent.day2 || []).map((session: any, idx: number) => (
                      <div key={idx} className="border-l-4 border-blue-600 pl-4 py-2">
                        <p className="font-medium">{session.time}</p>
                        <p className="text-gray-600">{session.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
