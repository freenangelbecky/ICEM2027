export const dynamic = 'force-dynamic';
import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { getRequestUser } from "@/lib/auth"
import { createSignedStorageUrl } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const tokenUser = getRequestUser(request)
    if (!tokenUser) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || user?.role !== "admin") {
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

    const paymentsWithSignedUrls = await Promise.all(
      (data || []).map(async (payment) => {
        if (!payment.preuve_paiement_url) {
          return payment
        }

        const signedUrl = await createSignedStorageUrl(
          "payment-proofs",
          payment.preuve_paiement_url,
        )
        return { ...payment, preuve_paiement_url: signedUrl }
      }),
    )

    return NextResponse.json(paymentsWithSignedUrls, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
