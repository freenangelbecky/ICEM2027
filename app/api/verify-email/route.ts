import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    // ✅ Vérifie token dans table verify_tokens
    const { data: tokenData, error } = await supabaseAdmin
      .from("verify_tokens")
      .select("user_id, expires_at")
      .eq("token", token)
      .gte("expires_at", new Date().toISOString())
      .single();

    if (error || !tokenData) {
      return NextResponse.json({ error: "Token invalide ou expiré" });
    }

    // ✅ Marque email comme vérifié
    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ email_verified: true })
      .eq("id", tokenData.user_id);

    if (updateError) {
      return NextResponse.json({ error: "Erreur vérification" });
    }

    // ✅ Supprime token utilisé
    await supabaseAdmin.from("verify_tokens").delete().eq("token", token);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json({ error: "Erreur serveur" });
  }
}
