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

export async function PUT(request: NextRequest) {
  try {
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()
    const { nom, prenom, institution } = body

    if (!nom || !prenom || !institution) {
      return NextResponse.json({ message: "Les champs Nom, Prénom et Institution sont requis" }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .update({
        nom: nom.trim(),
        prenom: prenom.trim(),
        institution: institution.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.userId)
      .select()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour" }, { status: 400 })
    }

    return NextResponse.json({ message: "Profil mis à jour avec succès", user: data ? data[0] : null })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
