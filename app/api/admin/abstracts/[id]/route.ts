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

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    console.log("[v0] PATCH request received for abstract update")

    const user = verifyAdminToken(request)
    if (!user) {
      console.log("[v0] Unauthorized access attempt")
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()
    const { status } = body
    const { id: abstractId } = params

    console.log("[v0] Updating abstract:", abstractId, "to status:", status)

    const { data, error } = await supabaseAdmin.from("abstracts").update({ status }).eq("id", abstractId).select()

    if (error) {
      console.error("[v0] Supabase error:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour", error: error.message }, { status: 400 })
    }

    console.log("[v0] Abstract updated successfully:", data)

    return NextResponse.json({
      message: "Statut mis à jour avec succès",
      abstract: data,
    })
  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ message: "Erreur serveur", error: String(error) }, { status: 500 })
  }
}
