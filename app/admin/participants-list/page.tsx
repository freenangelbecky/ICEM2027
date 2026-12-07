"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Users, Mail, Phone, Building, FileText, Search, LinkIcon } from "lucide-react"
import { Navbar } from "@/components/navbar"

export default function AdminParticipantsPage() {
  const [participants, setParticipants] = useState<any>(null)
  const [filteredParticipants, setFilteredParticipants] = useState<any>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedAbstract, setSelectedAbstract] = useState<any>(null)

  const totalParticipants = participants?.length || 0
const totalAccompagnateurs = participants?.reduce(
  (sum: any, p: { nombre_accompagnateurs: any }) => sum + (p.nombre_accompagnateurs ?? 0),
  0
)

const totalReservations = totalParticipants + totalAccompagnateurs
  useEffect(() => {
    fetchParticipants()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = participants.filter((participant: any) => {
        const user = participant.users
        const fullName = `${user.prenom} ${user.nom}`.toLowerCase()
        const email = user.email.toLowerCase()
        const institution = user.institution?.toLowerCase() || ""
        const search = searchTerm.toLowerCase()
        return fullName.includes(search) || email.includes(search) || institution.includes(search)
      })
      setFilteredParticipants(filtered)
    } else {
      setFilteredParticipants(participants)
    }
  }, [searchTerm, participants])

  const fetchParticipants = async () => {
    try {
      const response = await fetch("/api/admin/participants", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (response.ok) {
        const data = await response.json()
        setParticipants(data)
        setFilteredParticipants(data)
      }
    } catch (error) {
      console.error("Erreur:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-mist">
     <Navbar role="admin" />

      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-6 w-6" />
                  Liste des participants inscrits
                </CardTitle>
                <CardDescription>Participants avec paiement validé</CardDescription>
              </div>
              {/*<Badge variant="outline" className="text-lg px-3 py-1">
                {totalParticipants} Total participants
              </Badge>*/}
              <Badge variant="outline" className="text-lg px-3 py-1">
                 Total réservations : {totalReservations}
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
            ) : filteredParticipants.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "Aucun participant trouvé" : "Aucun participant inscrit pour le moment"}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredParticipants.map((participant: any) => {
                  const user = participant.users
                  return (
                    <div key={participant.id} className="border rounded-lg p-4 bg-white">
                      <div className="mb-3">
                        <h4 className="font-semibold text-lg">
                          {user.prenom} {user.nom} : {user.titre} 
                        </h4>
                        <h6 className="font-semibold text-sm text-gray-700">
                         Statut : {participant.statut} - Inscrit le {new Date(participant.date_inscription).toLocaleDateString()}
                        </h6>
                        <div className="flex flex-col gap-1 mt-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="h-4 w-4" />
                            <a href={`mailto:${user.email}`} className="hover:underline">
                              {user.email}
                            </a>
                          </div>
                          {user.telephone && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              {user.telephone}
                            </div>
                          )}
                          {user.institution && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Building className="h-4 w-4" />
                              {user.institution}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mt-4">
                        {/* Résumés */}
                        <div className="bg-brand-50 border border-brand-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-4 w-4 text-brand-600" />
                            <p className="font-medium text-brand-900">Résumés ({user.abstracts?.length || 0})</p>
                          </div>
                          {user.abstracts && user.abstracts.length > 0 ? (
                            <ul className="space-y-1">
                              {user.abstracts.map((abstract: any) => (
                                <li key={abstract.id} className="text-sm">
                                  <a
                                    onClick={() => setSelectedAbstract(abstract)}
                                    className="text-brand-600 hover:underline flex items-center gap-1"
                                  >
                                    <LinkIcon className="h-3 w-3" />
                                    {abstract.titre}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-gray-500">Aucun résumé</p>
                          )}
                        </div>

                        {/* Articles complets */}
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-brand-600" />
                          <p className="font-medium text-green-900">
                            Articles ({user.full_papers?.length || 0})
                          </p>
                        </div>
                        {user.full_papers && user.full_papers.length > 0 ? (
                          <ul className="space-y-1">
                            {user.full_papers.map((paper: any) => (
                              <li key={paper.id} className="text-sm">
                                {paper.fichier_url ? (
                                  <a
                                    href={paper.fichier_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-600 hover:underline flex items-center gap-1"
                                  >
                                    <LinkIcon className="h-3 w-3" />
                                    {paper.titre}
                                  </a>
                                ) : (
                                  <span className="text-gray-400 flex items-center gap-1">
                                    <LinkIcon className="h-3 w-3" />
                                    {paper.titre}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500">Aucun article</p>
                        )}
                      </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal for abstract details */}
      <Dialog open={!!selectedAbstract} onOpenChange={(open) => !open && setSelectedAbstract(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Titre</p>
              <p>{selectedAbstract?.titre}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Résumé</p>
              <p className="whitespace-pre-wrap">{selectedAbstract?.resume}</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-500">Statut</p>
              <Badge variant="outline">{selectedAbstract?.status}</Badge>
            </div>
            {selectedAbstract?.coauthors &&
              Array.isArray(selectedAbstract.coauthors) &&
              selectedAbstract.coauthors.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Co-auteurs</p>
                  <ul className="space-y-1">
                    {selectedAbstract.coauthors.map((coauthors: any, idx: number) => (
                      <li key={idx} className="text-sm">
                        {coauthors.nom} ({coauthors.email})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
