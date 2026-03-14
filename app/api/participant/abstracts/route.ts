import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"


const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET) as any
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    console.log("[v0] Fetching abstracts for user:", user.userId)

    // Récupérer les résumés dont l'utilisateur est auteur principal
    const { data: mainAuthorAbstracts, error: mainError } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .eq("user_id", user.userId)
      .order("created_at", { ascending: false })

    if (mainError) {
      console.error("[v0] Error fetching main author abstracts:", mainError)
      return NextResponse.json({ message: "Erreur lors de la récupération" }, { status: 400 })
    }

    console.log("[v0] Main author abstracts:", mainAuthorAbstracts?.length || 0)

    // Récupérer l'email de l'utilisateur
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    if (userError) {
      console.error("[v0] Error fetching user:", userError)
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    console.log("[v0] User email:", userData.email)

    // Récupérer tous les autres résumés pour trouver ceux où l'utilisateur est co-auteur
    const { data: allAbstracts, error: allError } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .neq("user_id", user.userId)
      .order("created_at", { ascending: false })

    if (allError) {
      console.error("[v0] Error fetching all abstracts:", allError)
    }

    // Filtrer pour trouver les résumés où l'utilisateur est co-auteur
    const coauthorAbstracts = (allAbstracts || []).filter((abstract: any) => {
      if (!abstract.coauthors) return false
      
      // ✅ FIX : coauthors est déjà un objet, pas besoin de JSON.parse
      const coauthorsList = Array.isArray(abstract.coauthors) 
        ? abstract.coauthors 
        : []
      
      return coauthorsList.some((ca: any) => ca.email === userData.email)
    })

    console.log("[v0] Co-author abstracts:", coauthorAbstracts.length)

    // Enrichir les données avec le flag isMainAuthor
    const enrichedData = [
      ...(mainAuthorAbstracts || []).map((abstract: any) => ({
        ...abstract,
        isMainAuthor: true,
        coauthors: Array.isArray(abstract.coauthors) ? abstract.coauthors : []
      })),
      ...coauthorAbstracts.map((abstract: any) => ({
        ...abstract,
        isMainAuthor: false,
        coauthors: Array.isArray(abstract.coauthors) ? abstract.coauthors : []
      })),
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    console.log("[v0] Total abstracts returned:", enrichedData.length)

    return NextResponse.json(enrichedData, {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  })
  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}