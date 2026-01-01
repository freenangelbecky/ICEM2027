import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl
    const token = url.searchParams.get("token")
    
    console.log("🔍 [CONFIRM] Token:", token?.slice(0, 8) + "...")

    if (!token) {
      console.log("❌ [CONFIRM] Token manquant")
      const registerUrl = new URL("/auth/register", "http://localhost:3000")
      registerUrl.searchParams.set("error", "Token manquant")
      return NextResponse.redirect(registerUrl)
    }

    // 1️⃣ VÉRIFIER TOKEN
    console.log("🔍 [CONFIRM] Recherche token dans email_verifications...")
    const { data: verification, error: verifyError } = await supabaseAdmin
      .from("email_verifications")
      .select("user_id, expires_at, email")
      .eq("confirmation_token", token)
      .single()

    console.log("🔍 [CONFIRM] Verification trouvée:", !!verification, "Error:", verifyError?.message)

    if (verifyError || !verification || new Date(verification.expires_at) < new Date()) {
      console.log("❌ [CONFIRM] Token invalide/expiré")
      const registerUrl = new URL("/auth/register", "http://localhost:3000")
      registerUrl.searchParams.set("error", "Lien invalide ou expiré")
      return NextResponse.redirect(registerUrl)
    }

    console.log("✅ [CONFIRM] Token valide, user_id:", verification.user_id)

    // 2️⃣ VÉRIFIER USER AVANT UPDATE
    const { data: userBefore } = await supabaseAdmin
      .from("users")
      .select("id, email, email_verified")
      .eq("id", verification.user_id)
      .single()

    console.log("🔍 [CONFIRM] User avant:", userBefore)

    // 3️⃣ UPDATE EMAIL_VERIFIED
    console.log("🔄 [CONFIRM] Update email_verified = true...")
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ email_verified: true })
      .eq("id", verification.user_id)

    console.log("🔍 [CONFIRM] Update error:", updateError)

    if (updateError) {
      console.error("❌ [CONFIRM] Update FAILED:", updateError.message)
      const registerUrl = new URL("/auth/register", "http://localhost:3000")
      registerUrl.searchParams.set("error", "Erreur mise à jour")
      return NextResponse.redirect(registerUrl)
    }

    // 4️⃣ VÉRIFIER USER APRÈS UPDATE
    const { data: userAfter } = await supabaseAdmin
      .from("users")
      .select("id, email, email_verified")
      .eq("id", verification.user_id)
      .single()

    console.log("✅ [CONFIRM] User après:", userAfter)

    // 5️⃣ NETTOYER TOKEN
    await supabaseAdmin.from("email_verifications").delete().eq("confirmation_token", token)

    // 6️⃣ SUCCÈS
    console.log("🎉 [CONFIRM] CONFIRMATION TERMINÉE")
    const loginUrl = new URL("/auth/login", "http://localhost:3000")
    loginUrl.searchParams.set("message", "Email confirmé ! Connectez-vous.")
    return NextResponse.redirect(loginUrl)

  } catch (error: any) {
    console.error("💥 [CONFIRM] ERREUR FATALE:", error.message)
    const registerUrl = new URL("/auth/login", "https://colloque3e2026.vercel.app")
    registerUrl.searchParams.set("error", "Erreur technique")
    return NextResponse.redirect(registerUrl)
  }
}
