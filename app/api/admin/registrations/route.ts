export const dynamic = 'force-dynamic';
import { headers } from 'next/headers';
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
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const { data, error } = await supabaseAdmin.from("registrations").select(`
      id,
      type_participation,
      montant,
      statut_paiement,
      nombre_accompagnateurs_adulte,
      nombre_accompagnateurs_enf,
      statut,
      date_inscription,
      user_id,
      users (nom, prenom, email, institution)
    `)

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la récupération" }, { status: 400 })
    }

    // Transformer les données pour correspondre au format attendu
    const registrations =
      data?.map((reg: any) => ({
        id: reg.id,
        participantId: reg.user_id,
        participant: reg.users,
        typeParticipation: reg.type_participation,
        nombre_accompagnateurs_adulte: reg.nombre_accompagnateurs_adulte,
        nombre_accompagnateurs_enf: reg.nombre_accompagnateurs_enf,
        montant: reg.montant,
        statutPaiement: reg.statut_paiement,
        statut: reg.statut,
        dateInscription: reg.date_inscription,
      })) || []

    return NextResponse.json(registrations)
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
