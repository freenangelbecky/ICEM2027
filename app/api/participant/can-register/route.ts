export const dynamic = "force-dynamic"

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

    const { data: mainAuthorAbstracts, error: mainError } = await supabaseAdmin
      .from("abstracts")
      .select("id, status")
      .eq("user_id", user.userId)
      .eq("status", "accepte")

    if (mainError) {
      console.error("Erreur Supabase:", mainError)
      return NextResponse.json({ message: "Erreur lors de la vérification" }, { status: 400 })
    }

    const isMainAuthor = mainAuthorAbstracts && mainAuthorAbstracts.length > 0

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    const { data: allAbstracts, error: allError } = await supabaseAdmin
      .from("abstracts")
      .select("id, status, coauthors")
      .eq("status", "accepte")
      .neq("user_id", user.userId)

    if (allError) {
      console.error("Erreur Supabase:", allError)
    }

    let isCoAuthor = false
    if (allAbstracts) {
      isCoAuthor = allAbstracts.some((abstract: any) => {
        if (!abstract.coauthors || !Array.isArray(abstract.coauthors)) return false
        return abstract.coauthors.some((ca: any) => ca.email === userData.email)
      })
    }

    const canRegister = isMainAuthor || isCoAuthor

    const { data: rejectedRegistration } = await supabaseAdmin
      .from("registrations")
      .select("id, statut")
      .eq("user_id", user.userId)
      .eq("statut", "rejected")
      .maybeSingle()

    return NextResponse.json({
      canRegister,
      isMainAuthor,
      isCoAuthor,
      registrationRejected: rejectedRegistration ? true : false,
      acceptedAbstracts: mainAuthorAbstracts || [],
    })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
