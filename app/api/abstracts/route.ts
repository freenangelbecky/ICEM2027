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

export async function POST(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const body = await request.json()
    const { titre, institution, axeThematique, typeContribution, resume, motsCles, coAuthors } = body

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("nom, prenom, email")
      .eq("id", user.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Build auteurs string with main author and co-authors
    const auteursString = `${userData.prenom} ${userData.nom} (${userData.email})${
      coAuthors && coAuthors.length > 0 ? "; " + coAuthors.map((ca: any) => `${ca.name} (${ca.email})`).join("; ") : ""
    }`

    const { data, error } = await supabaseAdmin
      .from("abstracts")
      .insert([
        {
          user_id: user.userId,
          titre,
          auteurs: auteursString, // Now we fill this field with all authors
          institution,
          email: userData.email,
          axe_thematique: axeThematique,
          type_contribution: typeContribution,
          resume,
          mots_cles: motsCles,
          coauthors: coAuthors || [], // Store co-authors array
          status: "en_attente",
        },
      ])
      .select()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la soumission : " + error.message }, { status: 400 })
    }

    return NextResponse.json({ message: "Résumé soumis avec succès", abstract: data }, { status: 201 })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    const { data, error } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .or(`user_id.eq.${user.userId},coauthors.cs.[{"email":"${userData.email}"}]`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la récupération : " + error.message }, { status: 400 })
    }

    const enrichedData = data?.map((abstract: any) => ({
      ...abstract,
      isMainAuthor: abstract.user_id === user.userId,
    }))

    return NextResponse.json(enrichedData || [])
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
