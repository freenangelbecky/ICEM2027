export const dynamic = "force-dynamic"
import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

/* =========================
   Vérification du JWT
========================= */
function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string }
  } catch {
    return null
  }
}

/* =========================
   Route GET : téléchargement
========================= */
export async function GET(request: NextRequest) {
  try {
    /* -------- Auth -------- */
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    /* -------- Params -------- */
    const { searchParams } = new URL(request.url)
    const paperId = searchParams.get("paper_id")

    if (!paperId) {
      return NextResponse.json(
        { message: "paper_id manquant" },
        { status: 400 }
      )
    }

    /* -------- Récupération du paper -------- */
    const { data: paper, error: paperError } = await supabaseAdmin
      .from("full_papers")
      .select("id, user_id, fichier_url, coauthors")
      .eq("id", paperId)
      .single()

    if (paperError || !paper) {
      return NextResponse.json(
        { message: "Article non trouvé" },
        { status: 404 }
      )
    }

    /* -------- Vérification auteur / co-auteur -------- */
    const { data: userData } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    const isMainAuthor = paper.user_id === user.userId
    const isCoauthor =
      Array.isArray(paper.coauthors) &&
      paper.coauthors.some(
        (ca: any) => ca.email === userData?.email
      )

    if (!isMainAuthor && !isCoauthor) {
      return NextResponse.json(
        { message: "Accès non autorisé" },
        { status: 403 }
      )
    }

    /* -------- URL fichier (source fiable : DB) -------- */
    const fileUrl: string = paper.fichier_url
    if (!fileUrl) {
      return NextResponse.json(
        { message: "Fichier non associé à cet article" },
        { status: 400 }
      )
    }

    /* -------- Extraction bucket + path -------- */
    const publicPrefix = "/storage/v1/object/public/"
    const index = fileUrl.indexOf(publicPrefix)

    if (index === -1) {
      return NextResponse.json(
        { message: "URL Supabase invalide" },
        { status: 400 }
      )
    }

    const storagePath = fileUrl.substring(index + publicPrefix.length)
    const [bucket, ...pathParts] = storagePath.split("/")
    const filePath = pathParts.join("/")

    if (!bucket || !filePath) {
      return NextResponse.json(
        { message: "Chemin du fichier invalide" },
        { status: 400 }
      )
    }
console.log("File URL:", fileUrl)
console.log("Bucket:", bucket)
console.log("File path:", filePath)

    console.log("Téléchargement :", { bucket, filePath })

    /* -------- Téléchargement depuis Supabase -------- */
    const { data: fileData, error: downloadError } =
      await supabaseAdmin.storage.from(bucket).download(filePath)

    if (downloadError || !fileData) {
      console.error("Erreur Supabase:", downloadError)
      return NextResponse.json(
        { message: "Erreur lors du téléchargement du fichier" },
        { status: 500 }
      )
    }

    /* -------- Conversion Blob → Buffer -------- */
    const buffer = Buffer.from(await fileData.arrayBuffer())
    const fileName = filePath.split("/").pop() || "article.pdf"

    /* -------- Réponse fichier -------- */
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": buffer.length.toString(),
      },
    })
  } catch (error: any) {
    console.error("Erreur serveur:", error)
    return NextResponse.json(
      { message: "Erreur serveur: " + error.message },
      { status: 500 }
    )
  }
}
