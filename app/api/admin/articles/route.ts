import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded.role === "admin" ? decoded : null
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] GET request received for articles list")

    const user = verifyAdminToken(request)
    if (!user) {
      console.log("[v0] Unauthorized access attempt")
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    // D'abord, récupérer les articles sans jointures pour tester
    const { data: articlesData, error: articlesError } = await supabaseAdmin
      .from("full_papers")
      .select("*")
      .order("date_soumission", { ascending: false })

    if (articlesError) {
      console.error("[v0] Supabase error fetching articles:", articlesError)
      return NextResponse.json(
        { message: "Erreur lors de la récupération des articles", error: articlesError.message },
        { status: 400 }
      )
    }

    console.log("[v0] Articles retrieved successfully, count:", articlesData?.length || 0)

    // Ensuite, enrichir avec les données utilisateurs si possible
    const formattedArticles = await Promise.all(
      (articlesData || []).map(async (article) => {
        let userData = null
        let abstractData = null

        // Récupérer l'utilisateur
        if (article.user_id) {
          const { data: user } = await supabaseAdmin
            .from("users")
            .select("id, prenom, nom, email, institution, telephone")
            .eq("id", article.user_id)
            .single()
          userData = user
        }

        // Récupérer le résumé associé
        if (article.abstract_id) {
          const { data: abstract } = await supabaseAdmin
            .from("abstracts")
            .select("id, titre, axe_thematique, type_contribution")
            .eq("id", article.abstract_id)
            .single()
          abstractData = abstract
        }

        return {
          id: article.id,
          titre: article.titre,
          auteurs: userData 
            ? `${userData.prenom || ''} ${userData.nom || ''}`.trim() 
            : 'Auteur inconnu',
          status: article.status,
          fichier_url: article.fichier_url,
          date_soumission: article.date_soumission,
          user: userData,
          abstract: abstractData
        }
      })
    )

    return NextResponse.json(formattedArticles || [])
  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json(
      { message: "Erreur serveur", error: String(error) },
      { status: 500 }
    )
  }
}