export const dynamic = "force-dynamic"

import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { createClient } from "@supabase/supabase-js"
import { createSignedStorageUrl } from "@/lib/storage"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(req: NextRequest) {
  try {
    console.log("[v0] Fetching participants...")
    const token = req.headers.get("Authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    const { data: currentUser, error: currentUserError } = await supabase
      .from("users")
      .select("role")
      .eq("id", decoded.userId)
      .single()

    if (currentUserError || currentUser?.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    const { data: registrations, error: regError } = await supabase
      .from("registrations")
      .select("*")
      //.eq("statut", "validated")
      .order("date_inscription", { ascending: false })

    if (regError) {
      console.log("[v0] Registrations error:", regError)
      throw regError
    }

    console.log("[v0] Found registrations:", registrations?.length)

    // Récupérer les données utilisateur et articles pour chaque inscription
    const participantsWithData = await Promise.all(
      (registrations || []).map(async (registration) => {
        const { data: user } = await supabase.from("users").select("*").eq("id", registration.user_id).single()

        if (!user) return null

        const { data: abstracts } = await supabase
          .from("abstracts")
          .select("titre, status, resume, auteurs, coauthors")
          .eq("user_id", user.id)

        const { data: fullPapers, error: fullPapersError } = await supabase
          .from("full_papers")
          .select("titre, date_soumission, fichier_url")
          .eq("user_id", user.id)

        if (fullPapersError) {
          throw fullPapersError
        }

        const fullPapersWithSignedUrls = await Promise.all(
          (fullPapers || []).map(async (paper) => {
            const signedUrl = await createSignedStorageUrl(
              "full-papers",
              paper.fichier_url,
            )
            return { ...paper, fichier_url: signedUrl }
          }),
        )

        return {
          ...registration,
          users: {
            ...user,
            abstracts: abstracts || [],
            full_papers: fullPapersWithSignedUrls,
          },
        }
      }),
    )

    const validParticipants = participantsWithData.filter((p) => p !== null)
    console.log("[v0] Returning participants with data:", validParticipants.length)
    return NextResponse.json(validParticipants, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("[v0] Erreur:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
