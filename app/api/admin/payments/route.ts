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

    const { data, error } = await supabaseAdmin.from("payments").select(`
      id,
      registration_id,
      user_id,
      montant,
      preuve_paiement_url,
      type_preuve,
      statut,
      registrations (
        id,
        type_participation,
        nombre_accompagnateurs_adulte,
        nombre_accompagnateurs_enf,
        user_id,
        users (id, nom, prenom, email, institution)
      )
    `).order("created_at", { ascending: false })

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la récupération des paiements" }, { status: 400 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
