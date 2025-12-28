"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Mail,
  Phone,
  Building,
  FileText,
  Search,
  LinkIcon,
} from "lucide-react";
import { AdminNavbar } from "@/components/admin-navbar";

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState([]);
  const [filteredAuthors, setFilteredAuthors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedAbstract, setSelectedAbstract] = useState<any>(null);

  useEffect(() => {
    fetchAuthors();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = authors.filter((author: any) => {
        const fullName = `${author.prenom} ${author.nom}`.toLowerCase();
        const email = author.email.toLowerCase();
        const institution = author.institution?.toLowerCase() || "";
        const search = searchTerm.toLowerCase();
        return (
          fullName.includes(search) ||
          email.includes(search) ||
          institution.includes(search)
        );
      });
      setFilteredAuthors(filtered);
    } else {
      setFilteredAuthors(authors);
    }
  }, [searchTerm, authors]);

  const fetchAuthors = async () => {
    try {
      const response = await fetch("/api/admin/authors", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) {
        const data = await response.json();
        setAuthors(data);
        setFilteredAuthors(data);
      }
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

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
                <CardDescription>
                  Consultez tous les auteurs avec leurs contacts et articles
                </CardDescription>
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
              <div className="text-center py-8 text-gray-500">
                Chargement...
              </div>
            ) : filteredAuthors.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm
                  ? "Aucun auteur trouvé"
                  : "Aucun auteur pour le moment"}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAuthors.map((author: any) => (
                  <div key={author.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-lg">
                          {author.prenom} {author.nom} : {author.titre}
                        </h4>
                        <div className="flex flex-col gap-1 mt-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="h-4 w-4" />
                            <a
                              href={`mailto:${author.email}`}
                              className="hover:underline"
                            >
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
                          <p className="font-medium text-blue-900">
                            Résumés ({author.abstracts?.length || 0})
                          </p>
                        </div>
                        {author.abstracts && author.abstracts.length > 0 ? (
                          <ul className="space-y-1">
                            {author.abstracts.map((abstract: any) => (
                              <li key={abstract.id} className="text-sm">
                                <a
                                  onClick={() => setSelectedAbstract(abstract)}
                                  className="text-blue-600 hover:underline flex items-center gap-1"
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
                          <FileText className="h-4 w-4 text-green-600" />
                          <p className="font-medium text-green-900">
                            Articles ({author.full_papers?.length || 0})
                          </p>
                        </div>
                        {author.full_papers && author.full_papers.length > 0 ? (
                          <ul className="space-y-1">
                            {author.full_papers.map((paper: any) => (
                              <li key={paper.id} className="text-sm">
                                {paper.fichier_url ? (
                                  <a
                                    href={paper.fichier_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-green-600 hover:underline flex items-center gap-1"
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
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={!!selectedAbstract}
        onOpenChange={(open) => !open && setSelectedAbstract(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedAbstract?.titre}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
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
                  <p className="text-sm font-medium text-gray-500">
                    Co-auteurs
                  </p>
                  <ul className="space-y-1">
                    {selectedAbstract.coauthors.map(
                      (coauthors: any, idx: number) => (
                        <li key={idx} className="text-sm">
                          {coauthors.nom} ({coauthors.email})
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
