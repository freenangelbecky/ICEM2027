export const dynamic = "force-dynamic"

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

    const { data, error } = await supabaseAdmin.from("content").select("data").eq("type", "call_for_papers").single()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Contenu non trouvé" }, { status: 404 })
    }

    return NextResponse.json(data?.data || {})
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  // Handle POST request here
}

export async function PUT(request: NextRequest) {
  try {
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()

    const { data, error } = await supabaseAdmin
      .from("content")
      .update({ data: body, updated_at: new Date().toISOString() })
      .eq("type", "call_for_papers")
      .select()
      .single()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour" }, { status: 400 })
    }

    return NextResponse.json({ message: "Appel à communications mis à jour", data: data?.data })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
