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
    if (!decoded) {
      return NextResponse.json({ error: "Token invalide" }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("email")
      .eq("id", decoded.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: "Utilisateur non trouvé" }, { status: 404 })
    }

    const { data: papers, error } = await supabase
      .from("full_papers")
      .select(`
        *,
        abstracts (
          titre,
          status,
          axe_thematique,
          type_contribution
        )
      `)
      .or(`user_id.eq.${decoded.userId},coauthors.cs.[{"email":"${userData.email}"}]`)
      .order("date_soumission", { ascending: false })

    if (error) throw error

    const enrichedPapers = papers?.map((paper: any) => ({
      ...paper,
      isMainAuthor: paper.user_id === decoded.userId,
    }))

    return NextResponse.json(enrichedPapers || [])
  } catch (error) {
    console.error("Erreur:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Token invalide" }, { status: 401 })
    }

    const body = await req.json()
    const { abstract_id, titre,auteur, fichier_url, coAuthors } = body

    const { data: abstract, error: abstractError } = await supabase
      .from("abstracts")
      .select("*")
      .eq("id", abstract_id)
      .eq("user_id", decoded.userId)
      .eq("status", "accepte")
      .single()

    if (abstractError || !abstract) {
      return NextResponse.json(
        { error: "Résumé non trouvé, non accepté, ou vous n'êtes pas l'auteur principal" },
        { status: 400 },
      )
    }

    const { data: paper, error } = await supabase
      .from("full_papers")
      .insert({
        abstract_id,
        user_id: decoded.userId,
        auteur: abstract.auteurs,
        titre,
        fichier_url,
        coauthors: coAuthors || abstract.coauthors || [], // Use co-authors from form or inherit from abstract
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(paper, { status: 201 })
  } catch (error) {
    console.error("Erreur:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
