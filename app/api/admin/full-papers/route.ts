import { type NextRequest, NextResponse } from "next/server"
import { getRequestUser } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function GET(req: NextRequest) {
  try {
    const tokenUser = getRequestUser(req)
    if (!tokenUser) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || user?.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    // Récupérer tous les articles complets avec les infos de l'auteur
    const { data: papers, error } = await supabaseAdmin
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
