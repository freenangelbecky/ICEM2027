import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    // Récupérer tous les articles complets avec les infos de l'auteur
    const { data: papers, error } = await supabase
      .from("full_papers")
      .select(`
        *,
        abstracts (
          titre,
          status,
          axe_thematique,
          type_contribution
        ),
        users (
          nom,
          prenom,
          email,
          institution,
          telephone
        )
      `).eq("status", "accepte")
      .order("date_soumission", { ascending: false })

    if (error) throw error

    return NextResponse.json(papers || [])
  } catch (error) {
    console.error("Erreur:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
