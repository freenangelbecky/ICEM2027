"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, ExternalLink, Download } from "lucide-react"
import { Navbar } from "@/components/navbar"

export default function AdminFullPapersPage() {
  const [papers, setPapers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  useEffect(() => {
    fetchPapers()
  }, [])
const downloadArticle = async (paperId: string, titre: string) => {
  setDownloadingId(paperId)

  try {
    const token = localStorage.getItem("token");
    
    // ✅ Vérifier que le token existe
    if (!token) {
      alert("Session expirée. Veuillez vous reconnecter.");
      window.location.href = "/login";
      return;
    }
    
    console.log("🔑 Token présent:", token.substring(0, 20) + "...")
    console.log("📥 Téléchargement article:", paperId)
    
    const apiUrl = `/api/admin/download?paper_id=${paperId}`
    
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("📡 Response status:", response.status)

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Erreur API:", error)
      
      if (response.status === 401) {
        alert("Session expirée. Veuillez vous reconnecter.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }
      
      throw new Error(error.message || "Impossible de télécharger le fichier");
    }

    // Vérifier le content-type
    const contentType = response.headers.get("content-type")
    
    if (contentType?.includes("application/json")) {
      const error = await response.json();
      throw new Error(error.message || "Erreur serveur");
    }

    // Récupérer le blob
    const blob = await response.blob();
    console.log("📦 Blob reçu, taille:", blob.size)

    // Créer le lien de téléchargement
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    
    const cleanTitle = titre
      .replace(/[^a-z0-9àâäéèêëïîôöùûüç\s-]/gi, '_')
      .replace(/\s+/g, '_')
      .toLowerCase()
      .substring(0, 50)
    
    link.download = `${cleanTitle}_${paperId}.pdf`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(link.href);
    
    console.log("✅ Fichier téléchargé avec succès");
    
  } catch (error: any) {
    console.error("❌ Erreur téléchargement:", error);
    alert(`Erreur: ${error.message}`);
  } finally {
    setDownloadingId(null)
  }
};
  const fetchPapers = async () => {
    try {
      setLoading(true)
      setLoadError(null)
      const token = localStorage.getItem("token")
      if (!token) {
        window.location.href = "/auth/login"
        return
      }

      const response = await fetch("/api/admin/full-papers", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) {
        throw new Error("Impossible de récupérer les articles")
      }

      setPapers(await response.json())
    } catch (error) {
      console.error("Erreur récupération articles:", error)
      setLoadError("Impossible de charger les articles. Veuillez réessayer.")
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
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Articles complets acceptés
            </CardTitle>
            <CardDescription>Consultez tous les articles complets acceptés</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Chargement...</div>
            ) : loadError ? (
              <div role="alert" className="text-center py-8 text-red-600">{loadError}</div>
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

                    

                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">
                        Soumis le {new Date(paper.date_soumission).toLocaleDateString()}
                      </p>
                      
                        <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadArticle(paper.id, paper.titre)}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Télécharger
                  </Button>
                     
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