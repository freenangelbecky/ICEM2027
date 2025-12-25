"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Users, Mail, Phone, Building, FileText, Search } from "lucide-react"
import { AdminNavbar } from "@/components/admin-navbar"

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState([])
  const [filteredAuthors, setFilteredAuthors] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAuthors()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = authors.filter((author: any) => {
        const fullName = `${author.prenom} ${author.nom}`.toLowerCase()
        const email = author.email.toLowerCase()
        const institution = author.institution?.toLowerCase() || ""
        const search = searchTerm.toLowerCase()
        return fullName.includes(search) || email.includes(search) || institution.includes(search)
      })
      setFilteredAuthors(filtered)
    } else {
      setFilteredAuthors(authors)
    }
  }, [searchTerm, authors])

  const fetchAuthors = async () => {
    try {
      const response = await fetch("/api/admin/authors", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setAuthors(data)
        setFilteredAuthors(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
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
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-6 w-6" />
                  Liste des auteurs
                </CardTitle>
                <CardDescription>Consultez tous les auteurs avec leurs contacts et articles</CardDescription>
              </div>
              <Badge variant="outline" className="text-lg px-3 py-1">
                {authors.length} auteurs
              </Badge>
            </div>
            <div className="mt-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, email ou institution..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Chargement...</div>
            ) : filteredAuthors.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "Aucun auteur trouvé" : "Aucun auteur pour le moment"}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAuthors.map((author: any) => (
                  <div key={author.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-lg">
                          {author.titre} {author.prenom} {author.nom}
                        </h4>
                        <div className="flex flex-col gap-1 mt-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="h-4 w-4" />
                            <a href={`mailto:${author.email}`} className="hover:underline">
                              {author.email}
                            </a>
                          </div>
                          {author.telephone && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              {author.telephone}
                            </div>
                          )}
                          {author.institution && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Building className="h-4 w-4" />
                              {author.institution}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      {/* Résumés */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <p className="font-medium text-blue-900">Résumés</p>
                        </div>
                        {author.abstracts && author.abstracts.length > 0 ? (
                          <div className="space-y-2">
                            {author.abstracts.map((abstract: any) => (
                              <div key={abstract.id} className="text-sm">
                                <p className="text-gray-700">{abstract.titre}</p>
                                <Badge
                                  variant={
                                    abstract.status === "accepte"
                                      ? "default"
                                      : abstract.status === "refuse"
                                        ? "destructive"
                                        : "secondary"
                                  }
                                  className="text-xs mt-1"
                                >
                                  {abstract.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">Aucun résumé</p>
                        )}
                      </div>

                      {/* Articles complets */}
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-green-600" />
                          <p className="font-medium text-green-900">Articles complets</p>
                        </div>
                        {author.full_papers && author.full_papers.length > 0 ? (
                          <div className="space-y-2">
                            {author.full_papers.map((paper: any) => (
                              <div key={paper.id} className="text-sm">
                                <p className="text-gray-700">{paper.titre}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(paper.date_soumission).toLocaleDateString()}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">Aucun article</p>
                        )}
                      </div>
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
