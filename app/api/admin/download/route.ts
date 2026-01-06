export const dynamic = 'force-dynamic'

import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  
  console.log("[Download] Authorization header:", authHeader ? "présent" : "absent")
  
  if (!authHeader) {
    console.log("[Download] ❌ Pas de header Authorization")
    return null
  }
  
  if (!authHeader.startsWith("Bearer ")) {
    console.log("[Download] ❌ Header ne commence pas par 'Bearer '")
    return null
  }
  
  const token = authHeader.substring(7)
  console.log("[Download] Token reçu:", token.substring(0, 20) + "...")
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    console.log("[Download] ✅ Token valide, userId:", decoded.userId)
    return decoded
  } catch (error: any) {
    console.log("[Download] ❌ Token invalide:", error.message)
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log("[Download] === Début de la requête ===")
    
    const user = verifyToken(request)
    
    if (!user) {
      console.log("[Download] ❌ Vérification token échouée")
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    console.log("[Download] ✅ User authentifié:", user.userId)

    // Vérifier que l'utilisateur est admin
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("role, email")
      .eq("id", user.userId)
      .single()

    console.log("[Download] User data:", userData)

    if (userError || !userData) {
      console.log("[Download] ❌ Utilisateur non trouvé:", userError)
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    if (userData.role !== "admin") {
      console.log("[Download] ❌ Pas admin, rôle:", userData.role)
      return NextResponse.json({ message: "Accès refusé - Admin uniquement" }, { status: 403 })
    }

    console.log("[Download] ✅ Admin vérifié:", userData.email)

    // Récupérer les paramètres
    const { searchParams } = new URL(request.url)
    const paperId = searchParams.get("paper_id")
    const fileUrl = searchParams.get("file_url")

    console.log("[Download] Paper ID:", paperId)
    console.log("[Download] File URL:", fileUrl)

    if (!paperId || !fileUrl) {
      return NextResponse.json({ message: "Paramètres manquants" }, { status: 400 })
    }

    // Vérifier que l'article existe
    const { data: paper, error: paperError } = await supabaseAdmin
      .from("full_papers")
      .select("id, titre")
      .eq("id", paperId)
      .single()

    if (paperError || !paper) {
      console.log("[Download] ❌ Article non trouvé:", paperError)
      return NextResponse.json({ message: "Article non trouvé" }, { status: 404 })
    }

    console.log("[Download] ✅ Article trouvé:", paper.titre)

    // Extraire bucket et path de l'URL
    const bucketName = "full-papers" // adapte au nom réel du bucket
const filePath = fileUrl         // ex: "88a4fa.../14_1767....pdf"

console.log("[Download] Bucket:", bucketName)
console.log("[Download] Path:", filePath)

const { data: fileData, error: downloadError } = await supabaseAdmin
  .storage
  .from(bucketName)
  .download(filePath)

    console.log("[Download] Bucket:", bucketName)
    console.log("[Download] Path:", filePath)

    

    if (downloadError || !fileData) {
      console.error("[Download] ❌ Erreur Supabase:", downloadError)
      return NextResponse.json({ 
        message: "Erreur lors du téléchargement du fichier",
        error: downloadError?.message 
      }, { status: 500 })
    }

    console.log("[Download] ✅ Fichier téléchargé depuis Supabase")

    // Convertir en Buffer
    const buffer = Buffer.from(await fileData.arrayBuffer())
    console.log("[Download] ✅ Buffer créé, taille:", buffer.length)

    const fileName = filePath.split("/").pop() || `article_${paperId}.pdf`

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": buffer.length.toString(),
      },
    })

  } catch (error: any) {
    console.error("[Download] ❌ Erreur serveur:", error)
    return NextResponse.json({ 
      message: "Erreur serveur: " + error.message 
    }, { status: 500 })
  }
}