export const dynamic = "force-dynamic"
export const runtime = "nodejs"

import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) return null

  try {
    const decoded = jwt.verify(authHeader.substring(7), JWT_SECRET) as any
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

    console.log("[Export] Début de l'export des données...")

    // Récupérer tous les participants
    const { data: users, error: usersError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("role", "participant")
      .order("date_creation", { ascending: false })

    if (usersError) {
      console.error("[Export] Erreur users:", usersError)
      return NextResponse.json({ message: "Erreur récupération users" }, { status: 500 })
    }

    console.log(`[Export] ${users?.length || 0} participants trouvés`)

    // Récupérer toutes les données nécessaires
    const { data: abstracts } = await supabaseAdmin.from("abstracts").select("user_id, id, titre, coauthors")
    const { data: papers } = await supabaseAdmin.from("full_papers").select("user_id, id, titre, coauthors")
    const { data: registrations } = await supabaseAdmin.from("registrations").select("*")
    const { data: payments } = await supabaseAdmin.from("payments").select("*")

    console.log("[Export] Données récupérées:", {
      abstracts: abstracts?.length,
      papers: papers?.length,
      registrations: registrations?.length,
      payments: payments?.length,
    })

    const exportData = (users || []).map((u: any) => {
      const userAbstracts = abstracts?.filter((a: any) => a.user_id === u.id) || []
      const userPapers = papers?.filter((p: any) => p.user_id === u.id) || []

      const userRegistration = registrations?.find((r: any) => r.user_id === u.id) || null

      const userPayment = userRegistration ? payments?.find((p: any) => p.registration_id === userRegistration.id) : null

      const firstAbstract = userAbstracts[0]
      const firstPaper = userPapers[0]
      const coauthors = firstAbstract?.coauthors || firstPaper?.coauthors || []
      const firstCoauthor = Array.isArray(coauthors) && coauthors.length > 0 ? coauthors[0] : null

      // ✅ Valeurs chambre fiables depuis registrations.room_type
      const roomType = userRegistration?.room_type
      const isSingle = roomType === "single"
      const isDouble = roomType === "double"

      // ✅ Accompagnants depuis tes colonnes
      const accompAd = Number(userRegistration?.nombre_accompagnateurs_adulte || 0)
      const accompEnf = Number(userRegistration?.nombre_accompagnateurs_enf || 0)

      // ✅ Titres (concat)
      const titresResumes = userAbstracts.map((a: any) => a.titre).filter(Boolean).join(" | ")
      const titresArticles = userPapers.map((p: any) => p.titre).filter(Boolean).join(" | ")

      return {
        "Nom": u.nom || "",
        "Prénom": u.prenom || "",
        "Email": u.email || "",
        "Institution": u.institution || "",

        "Mail co auteur": firstCoauthor?.email || "",
        "Affiliation co auteur": firstCoauthor?.affiliation || "",

        "nbre de résumés": userAbstracts.length,
        "nbre d'articles": userPapers.length,
        "titre(s) résumé(s)": titresResumes,
        "titre(s) article(s)": titresArticles,

        "Resumé oui / non": userAbstracts.length > 0 ? "Oui" : "Non",
        "art compl oui / non": userPapers.length > 0 ? "Oui" : "Non",

        "inscri auteur oui / non": userRegistration ? "Oui" : "Non",
        "inscri co auteur oui / non": "",

        "nbr total présent": 0, // (tu avais une logique liée à auteur/co-auteur présent, supprimée)

        "Chb single oui / non": isSingle ? "Oui" : "Non",
        "Chb double oui / non": isDouble ? "Oui" : "Non",

        "accomp ad": accompAd,
        "accomp enf": accompEnf,

        // NB: si tu as une colonne "nb_chb" réelle dans registrations, tu peux la remettre ici.
        "nb chb": 0,

        "Pays": u.pays || "",

        // si tu as une colonne participation_en_ligne dans registrations, remets-la:
        "en ligne oui / non": userRegistration?.participation_en_ligne === true ? "Oui" : "Non",

        "Mod pmt": userPayment?.type_preuve || "",
        "Jusificatif envoyé oui / non": userPayment?.fichier_url ? "Oui" : "Non",

        "inscrit présent sans art oui / non": userRegistration && userPapers.length === 0 ? "Oui" : "Non",

        "Remarque": userRegistration?.remarques || "",
      }
    })

    console.log(`[Export] ${exportData.length} lignes formatées`)

    return NextResponse.json({
      success: true,
      participants: exportData,
      count: exportData.length,
    })
  } catch (error: any) {
    console.error("[Export] Erreur:", error)
    return NextResponse.json(
      {
        message: "Erreur serveur",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
