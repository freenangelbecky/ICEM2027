import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const registrationId = formData.get("registrationId") as string;
    const typePreuve = formData.get("typePreuve") as string;
    const file = formData.get("file") as File | null;

    const userEmail = request.headers.get("X-User-Email");
    if (!userEmail || !registrationId) {
      return NextResponse.json(
        { message: "Utilisateur ou inscription manquant" },
        { status: 400 }
      );
    }

    // 1️⃣ récupérer l'utilisateur
    const { data: user } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", userEmail)
      .single();

    if (!user) {
      return NextResponse.json({ message: "Utilisateur introuvable" }, { status: 404 });
    }

    // 2️⃣ récupérer l'inscription
    const { data: registration, error: regError } = await supabaseAdmin
      .from("registrations")
      .select("montant")
      .eq("id", registrationId)
      .single();

    if (regError || !registration) {
      return NextResponse.json(
        { message: "Inscription introuvable" },
        { status: 404 }
      );
    }

    let file_url: string | null = null;

    // 3️⃣ upload fichier si présent
    if (file) {
      const filePath = `${user.id}/${Date.now()}_${file.name}`;

      const { error: uploadError } = await supabaseAdmin.storage
        .from("payment-proofs")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return NextResponse.json({ message: "Erreur upload fichier" }, { status: 500 });
      }

      file_url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/payment-proofs/${filePath}`;
    }

    // ✅ 4️⃣ VÉRIFIER SI PAIEMENT EXISTE DÉJÀ
    const { data: existingPayment } = await supabaseAdmin
      .from("payments")
      .select("id")
      .eq("registration_id", registrationId)
      .maybeSingle();

    const paymentData = {
      user_id: user.id,
      registration_id: registrationId,
      type_preuve: typePreuve,
      preuve_paiement_url: file_url || null,
      montant: registration.montant,
      statut: "en_attente",
    };

    let result;

    if (existingPayment) {
      // ✅ UPDATE si existe déjà
      console.log("[PAYMENT] Mise à jour paiement existant:", registrationId);
      const { error: updateError } = await supabaseAdmin
        .from("payments")
        .update(paymentData)
        .eq("registration_id", registrationId);

      if (updateError) {
        return NextResponse.json({ message: updateError.message }, { status: 500 });
      }
      result = { updated: true };
    } else {
      // ✅ INSERT si nouveau
      console.log("[PAYMENT] Nouveau paiement:", registrationId);
      const { error: insertError } = await supabaseAdmin
        .from("payments")
        .insert(paymentData);

      if (insertError) {
        return NextResponse.json({ message: insertError.message }, { status: 500 });
      }
      result = { created: true };
    }

    // ✅ 5️⃣ Met statut inscription
    if(paymentData.preuve_paiement_url != null){
    await supabaseAdmin
      .from("registrations")
      .update({ statut: "payment_submitted" })
      .eq("id", registrationId);
}
    return NextResponse.json({ success: true, ...result });
    

  } catch (e) {
    console.error("[PAYMENT UPLOAD ERROR]", e);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}

