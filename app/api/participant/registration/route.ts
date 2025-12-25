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

    const { data, error } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("user_id", user.userId)
      .maybeSingle()

    if (error && error.code !== "PGRST116") {
      // PGRST116 = aucune ligne trouvée (c'est normal)
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la récupération" }, { status: 400 })
    }

    return NextResponse.json(data || null)
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const body = await request.json()
    const { typeParticipation, montant } = body

    const { data, error } = await supabaseAdmin.from("registrations").insert([
      {
        user_id: user.userId,
        type_participation: typeParticipation,
        montant,
        statut_paiement: "en_attente",
        statut: "en_attente",
      },
    ])

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de l'inscription : " + error.message }, { status: 400 })
    }

    return NextResponse.json({ message: "Inscription créée avec succès", registration: data }, { status: 201 })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
