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

    console.log("[v0] Fetching abstracts for user:", user.userId)

    const { data: mainAuthorAbstracts, error: mainError } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .eq("user_id", user.userId)
      .order("created_at", { ascending: false })

    if (mainError) {
      console.error("[v0] Error fetching main author abstracts:", mainError)
      return NextResponse.json({ message: "Erreur lors de la récupération" }, { status: 400 })
    }

    console.log("[v0] Main author abstracts:", mainAuthorAbstracts?.length || 0)

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    if (userError) {
      console.error("[v0] Error fetching user:", userError)
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    console.log("[v0] User email:", userData.email)

    const { data: allAbstracts, error: allError } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .neq("user_id", user.userId)
      .order("created_at", { ascending: false })

    if (allError) {
      console.error("[v0] Error fetching all abstracts:", allError)
    }

    const coauthorAbstracts = (allAbstracts || []).filter((abstract: any) => {
      if (!abstract.coauthors) return false
      return abstract.coauthors.some((ca: any) => ca.email === userData.email)
    })

    console.log("[v0] Co-author abstracts:", coauthorAbstracts.length)

    const enrichedData = [
      ...(mainAuthorAbstracts || []).map((abstract: any) => ({
        ...abstract,
        isMainAuthor: true,
      })),
      ...coauthorAbstracts.map((abstract: any) => ({
        ...abstract,
        isMainAuthor: false,
      })),
    ].sort((a, b) => new Date(b.date_creation).getTime() - new Date(a.date_creation).getTime())

    console.log("[v0] Total abstracts returned:", enrichedData.length)

    return NextResponse.json(enrichedData)
  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
