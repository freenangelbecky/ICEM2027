export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import { getRequestUser } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { getStorageObjectPath } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const tokenUser = getRequestUser(request)
    if (!tokenUser) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const paperId = new URL(request.url).searchParams.get("paper_id")
    if (!paperId) {
      return NextResponse.json({ message: "paper_id manquant" }, { status: 400 })
    }

    const { data: paper, error: paperError } = await supabaseAdmin
      .from("full_papers")
      .select("id, user_id, fichier_url")
      .eq("id", paperId)
      .single()

    if (paperError || !paper) {
      return NextResponse.json({ message: "Article non trouvé" }, { status: 404 })
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || !user) {
      return NextResponse.json({ message: "Utilisateur introuvable" }, { status: 401 })
    }

    if (user.role !== "admin" && paper.user_id !== tokenUser.userId) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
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
      return NextResponse.json(
        { message: "Erreur lors du téléchargement du fichier" },
        { status: 500 },
      )
    }

    const buffer = Buffer.from(await fileData.arrayBuffer())
    const fileName = filePath.split("/").pop() || "article.pdf"

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("Erreur serveur téléchargement article:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
