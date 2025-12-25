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

export async function PUT(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const body = await request.json()
    const { nom, prenom, institution, titre, telephone } = body

    // Valider que les champs requis sont présents
    if (!nom || !prenom || !institution) {
      return NextResponse.json({ message: "Les champs Nom, Prénom et Institution sont requis" }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .update({
        nom: nom.trim(),
        prenom: prenom.trim(),
        institution: institution.trim(),
        titre: titre && titre.trim() ? titre.trim() : null,
        telephone: telephone && telephone.trim() ? telephone.trim() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.userId)
      .select()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour : " + error.message }, { status: 400 })
    }

    return NextResponse.json({ message: "Profil mis à jour avec succès", user: data ? data[0] : null }, { status: 200 })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur: " + String(error) }, { status: 500 })
  }
}
