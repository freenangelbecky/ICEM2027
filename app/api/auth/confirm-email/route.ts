// app/api/auth/confirm-email/route.ts
import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token } = body

    if (!token) {
      return NextResponse.json(
        { message: "Token manquant" },
        { status: 400 }
      )
    }

    console.log("[Confirm Email] Vérification token:", token.slice(0, 10) + "...")

    // 1. Trouver le token dans email_verifications
    const { data: verification, error: verificationError } = await supabaseAdmin
      .from("email_verifications")
      .select("*")
      .eq("confirmation_token", token)
      .single()

    if (verificationError || !verification) {
      console.error("[Confirm Email] Token non trouvé:", verificationError)
      return NextResponse.json(
        { message: "Token invalide ou expiré" },
        { status: 400 }
      )
    }

    // 2. Vérifier l'expiration
    const now = new Date()
    const expiresAt = new Date(verification.expires_at)

    if (now > expiresAt) {
      console.log("[Confirm Email] Token expiré")
      return NextResponse.json(
        { message: "Ce lien a expiré. Veuillez créer un nouveau compte." },
        { status: 400 }
      )
    }

    // 3. Mettre à jour l'utilisateur comme vérifié
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ 
        email_verified: true,
        updated_at: new Date().toISOString()
      })
      .eq("id", verification.user_id)

    if (updateError) {
      console.error("[Confirm Email] Erreur update:", updateError)
      return NextResponse.json(
        { message: "Erreur lors de la confirmation" },
        { status: 500 }
      )
    }

    // 4. Supprimer le token utilisé
    await supabaseAdmin
      .from("email_verifications")
      .delete()
      .eq("confirmation_token", token)

    console.log("[Confirm Email] ✅ Email confirmé pour user:", verification.user_id)

    return NextResponse.json({
      message: "✅ Votre email a été confirmé avec succès ! Vous pouvez maintenant vous connecter.",
      success: true
    })

  } catch (error: any) {
    console.error("[Confirm Email] Erreur:", error)
    return NextResponse.json(
      { message: "Erreur serveur lors de la confirmation" },
      { status: 500 }
    )
  }
}