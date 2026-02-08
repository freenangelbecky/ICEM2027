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

    const {
      typeParticipation,
      montant,
      
      hasAccompanists,
      numAccompanistsA,
      numAccompanistsE,
      roomType,
    } = body

    if (!typeParticipation || montant === undefined || montant === null) {
      return NextResponse.json({ message: "Type de participation et montant requis" }, { status: 400 })
    }

    // ✅ Contrainte: single => pas d'accompagnants
    const effectiveRoomType: "double" | "single" = roomType === "single" ? "single" : "double"
    const effectiveHasAccompanists = effectiveRoomType === "single" ? false : !!hasAccompanists
    const effectiveNumA = effectiveRoomType === "single" ? 0 : Number(numAccompanistsA || 0)
    const effectiveNumE = effectiveRoomType === "single" ? 0 : Number(numAccompanistsE || 0)

    if (effectiveHasAccompanists && effectiveNumA === 0 && effectiveNumE === 0) {
      return NextResponse.json({ message: "Veuillez spécifier le nombre d'accompagnants" }, { status: 400 })
    }

    // ✅ Supprimer inscription rejetée si existe
    const { data: rejectedRegistration } = await supabaseAdmin
      .from("registrations")
      .select("id")
      .eq("user_id", user.userId)
      .eq("statut", "rejected")
      .maybeSingle()

    if (rejectedRegistration) {
      await supabaseAdmin.from("registrations").delete().eq("id", rejectedRegistration.id)
    }

    // ✅ Vérifier inscription déjà en cours (autre que rejetée)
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

    // ✅ Créer l'inscription
    const { data, error } = await supabaseAdmin
      .from("registrations")
      .insert([
        {
          user_id: user.userId,
          type_participation: typeParticipation,
          montant,
          statut: "payment_pending",
          resume_accepte: true,

          room_type: effectiveRoomType,

          // ✅ Colonnes séparées adultes/enfants
          nombre_accompagnateurs_adulte: effectiveHasAccompanists ? effectiveNumA : 0,
          nombre_accompagnateurs_enf: effectiveHasAccompanists ? effectiveNumE : 0,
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
