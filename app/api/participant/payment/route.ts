export const dynamic = "force-dynamic"

import { NextResponse } from "next/server"
import { getRequestUser } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { createSignedStorageUrl } from "@/lib/storage"

export async function GET(request: Request) {
  try {
    const tokenUser = getRequestUser(request)
    if (!tokenUser) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 401 })
    }

    const registrationId = new URL(request.url).searchParams.get("registration_id")
    let query = supabaseAdmin
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)

    if (user.role === "admin") {
      if (!registrationId || registrationId === "undefined") {
        return NextResponse.json(
          { error: "ID d'inscription requis pour un administrateur" },
          { status: 400 },
        )
      }
      query = query.eq("registration_id", registrationId)
    } else {
      query = query.eq("user_id", user.id)
      if (registrationId && registrationId !== "undefined") {
        query = query.eq("registration_id", registrationId)
      }
    }

    const { data: payment, error } = await query.maybeSingle()
    if (error) {
      console.error("Erreur récupération paiement:", error)
      return NextResponse.json({ error: "Erreur lors de la récupération du paiement" }, { status: 500 })
    }

    if (!payment?.preuve_paiement_url) {
      return NextResponse.json(payment, {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      })
    }

    const signedUrl = await createSignedStorageUrl(
      "payment-proofs",
      payment.preuve_paiement_url,
    )

    return NextResponse.json(
      { ...payment, preuve_paiement_url: signedUrl },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      },
    )
  } catch (error) {
    console.error("Erreur serveur récupération paiement:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
