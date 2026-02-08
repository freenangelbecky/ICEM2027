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

    const { data: abstracts, error } = await supabaseAdmin.from("abstracts").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la récupération" }, { status: 400 })
    }
const list = abstracts ?? []

    // 2) Récupérer tous les users correspondants
    const userIds = Array.from(new Set(list.map((a: any) => a.user_id).filter(Boolean)))
    let usersById = new Map<string, any>()

    if (userIds.length > 0) {
      const { data: users, error: usersError } = await supabaseAdmin
        .from("users")
        .select("id, nom, prenom, email, institution, pays")
        .in("id", userIds)

      if (usersError) {
        console.error("[ADMIN_ABSTRACTS] users error:", usersError)
        // On ne casse pas la liste si users échoue
      } else {
        usersById = new Map((users ?? []).map((u: any) => [u.id, u]))
      }
    }

    // 3) Merge : on ajoute `user` dans chaque abstract
    const enriched = list.map((a: any) => ({
      ...a,
      user: a.user_id ? (usersById.get(a.user_id) ?? null) : null,
    }))

    return NextResponse.json(enriched)
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
