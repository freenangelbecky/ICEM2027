import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const userEmailHeader = request.headers.get("X-User-Email");

    if (!userEmailHeader) {
      return NextResponse.json(null); // pas d'utilisateur
    }

    // 1️⃣ Récupérer l'utilisateur
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, email")
      .eq("email", userEmailHeader)
      .single();

    if (userError || !userData) {
      console.error("[Payment] Utilisateur non trouvé:", userError);
      return NextResponse.json(null);
    }

    // 2️⃣ Récupérer le paiement
    const { data: paymentData, error: paymentError } = await supabaseAdmin
      .from("payments")
      .select("*")
      .eq("user_id", userData.id)
      .maybeSingle(); // retourne null si aucun paiement

    if (paymentError) {
      console.error("[Payment] Erreur récupération paiement:", paymentError);
      return NextResponse.json(null);
    }

    // ✅ 3️⃣ Retourner le paiement
    return NextResponse.json(paymentData || null);
  } catch (error) {
    console.error("[Payment] Erreur serveur:", error);
    return NextResponse.json(null, { status: 500 });
  }
}
