export const dynamic = 'force-dynamic'

import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { getRequestUser } from "@/lib/auth"
import { getStorageObjectPath } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    console.log("[Download] === Début de la requête ===")
    
    const tokenUser = getRequestUser(request)
    if (!tokenUser) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("role, email")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    if (userData.role !== "admin") {
      return NextResponse.json({ message: "Accès refusé - Admin uniquement" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const paperId = searchParams.get("paper_id")
    if (!paperId) {
      return NextResponse.json({ message: "Paramètres manquants" }, { status: 400 })
    }

    const { data: paper, error: paperError } = await supabaseAdmin
      .from("full_papers")
      .select("id, titre, fichier_url")
      .eq("id", paperId)
      .single()

    if (paperError || !paper) {
      return NextResponse.json({ message: "Article non trouvé" }, { status: 404 })
    }

    const filePath = getStorageObjectPath(paper.fichier_url, "full-papers")
    if (!filePath) {
      return NextResponse.json({ message: "Chemin de fichier invalide" }, { status: 500 })
    }

    const { data: fileData, error: downloadError } = await supabaseAdmin.storage
      .from("full-papers")
      .download(filePath)

    if (downloadError || !fileData) {
      console.error("Erreur Supabase téléchargement article:", downloadError)
      return NextResponse.json({
        message: "Erreur lors du téléchargement du fichier",
        error: downloadError?.message 
      }, { status: 500 })
    }

    const buffer = Buffer.from(await fileData.arrayBuffer())
    const fileName = filePath.split("/").pop() || `article_${paperId}.pdf`

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": buffer.length.toString(),
      },
    })

  } catch (error: any) {
    console.error("Erreur serveur téléchargement article:", error)
    return NextResponse.json({ 
      message: "Erreur serveur: " + error.message 
    }, { status: 500 })
  }
}