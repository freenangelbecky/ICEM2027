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
    const { typeParticipation, montant, nombreAccompagnateurs } = body

    if (!typeParticipation || !montant) {
      return NextResponse.json({ message: "Type de participation et montant requis" }, { status: 400 })
    }

    // Vérifier si l'utilisateur a un résumé accepté
    const { data: abstracts, error: abstractError } = await supabaseAdmin
      .from("abstracts")
      .select("id")
      .eq("user_id", user.userId)
      .eq("status", "accepte")

    if (abstractError) {
      console.error("Erreur lors de la vérification du résumé:", abstractError)
      return NextResponse.json({ message: "Erreur lors de la vérification du résumé" }, { status: 400 })
    }

    if (!abstracts || abstracts.length === 0) {
      return NextResponse.json({ message: "Vous devez avoir un résumé accepté pour vous inscrire" }, { status: 403 })
    }

    const { data: rejectedRegistration } = await supabaseAdmin
      .from("registrations")
      .select("id")
      .eq("user_id", user.userId)
      .eq("statut", "rejected")
      .maybeSingle()

    if (rejectedRegistration) {
      await supabaseAdmin.from("registrations").delete().eq("id", rejectedRegistration.id)
    }

    // Vérifier si l'utilisateur n'a pas déjà une inscription en cours (autre que rejetée)
    const { data: existingRegistration, error: existingError } = await supabaseAdmin
      .from("registrations")
      .select("id, statut")
      .eq("user_id", user.userId)
      .neq("statut", "rejected")

    if (existingError && existingError.code !== "PGRST116") {
      console.error("Erreur Supabase:", existingError)
      return NextResponse.json({ message: "Erreur lors de la vérification" }, { status: 400 })
    }

    if (existingRegistration && existingRegistration.length > 0) {
      return NextResponse.json({ message: "Vous avez déjà une inscription en cours" }, { status: 400 })
    }

    // Créer l'inscription
    const { data, error } = await supabaseAdmin
      .from("registrations")
      .insert([
        {
          user_id: user.userId,
          type_participation: typeParticipation,
          montant,
          nombre_accompagnateurs: body.numAccompanists,
          statut: "payment_pending",
          resume_accepte: true,
        },
      ])
      .select()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json(
        { message: "Erreur lors de la création de l'inscription : " + error.message },
        { status: 400 },
      )
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ message: "Erreur: impossible de créer l'inscription" }, { status: 400 })
    }

    return NextResponse.json(
      {
        message: "Inscription créée avec succès",
        registration: data[0],
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur: " + String(error) }, { status: 500 })
  }
}
