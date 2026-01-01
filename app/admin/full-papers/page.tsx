"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, ExternalLink } from "lucide-react"
import { AdminNavbar } from "@/components/admin-navbar"
import { supabase } from "@/lib/supabase-client"

export default function AdminFullPapersPage() {
  const [papers, setPapers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPapers()
  }, [])

  const fetchPapers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("full_papers")
        .select(`
          *,
          users:user_id(*),
          abstracts:abstract_id(*)
        `)
        .eq("status", "accepte")
        .order("updated_at", { ascending: false })

      if (error) {
        console.error("Erreur Supabase:", error)
        setPapers([])
      } else {
        setPapers(data || [])
      }
    } catch (err) {
      console.error("Erreur:", err)
      setPapers([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Articles complets acceptés
            </CardTitle>
            <CardDescription>Consultez tous les articles complets acceptés</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Chargement...</div>
            ) : papers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Aucun article accepté pour le moment</div>
            ) : (
              <div className="space-y-4">
                {papers.map((paper: any) => (
                  <div key={paper.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{paper.titre}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Auteur: {paper.users?.prenom} {paper.users?.nom}
                        </p>
                        <p className="text-sm text-gray-600">
                          Email: {paper.users?.email} | Tél: {paper.users?.telephone}
                        </p>
                        <p className="text-sm text-gray-600">Institution: {paper.users?.institution}</p>
                      </div>
                      <Badge>{paper.status}</Badge>
                    </div>

                    {paper.abstracts && (
                      <div className="bg-gray-50 border rounded-lg p-3 mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Résumé associé</p>
                        <p className="text-sm text-gray-600">{paper.abstracts?.titre}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {paper.abstracts?.axe_thematique}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {paper.abstracts?.type_contribution}
                          </Badge>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">
                        Soumis le {new Date(paper.date_soumission).toLocaleDateString()}
                      </p>
                      <a href={paper.fichier_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Télécharger l'article
                        </Button>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}