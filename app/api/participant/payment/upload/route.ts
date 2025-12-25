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

export async function POST(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const registrationId = formData.get("registrationId") as string
    const typePreuve = formData.get("typePreuve") as string

    if (!file || !registrationId || !typePreuve) {
      return NextResponse.json({ message: "Fichier, ID d'inscription et type de preuve requis" }, { status: 400 })
    }

    // Vérifier que l'inscription appartient à l'utilisateur
    const { data: registration, error: regError } = await supabaseAdmin
      .from("registrations")
      .select("id, user_id, montant, statut")
      .eq("id", registrationId)
      .eq("user_id", user.userId)
      .maybeSingle()

    if (regError || !registration) {
      return NextResponse.json({ message: "Inscription non trouvée ou non autorisée" }, { status: 403 })
    }

    if (registration.statut !== "payment_pending") {
      return NextResponse.json({ message: "L'inscription n'est pas en attente de paiement" }, { status: 400 })
    }

    // Convertir le fichier en base64 pour le stockage
    const buffer = await file.arrayBuffer()
    const base64 = Buffer.from(buffer).toString("base64")
    const fileName = `${user.userId}/${registrationId}/${Date.now()}-${file.name}`

    // Uploader dans Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage.from("payment-proofs").upload(fileName, buffer, {
      contentType: file.type,
    })

    if (uploadError) {
      console.error("Erreur upload:", uploadError)
      return NextResponse.json({ message: "Erreur lors du téléchargement du fichier" }, { status: 400 })
    }

    // Obtenir l'URL publique du fichier
    const { data } = supabaseAdmin.storage.from("payment-proofs").getPublicUrl(fileName)

    // Créer l'enregistrement de paiement
    const { data: payment, error: paymentError } = await supabaseAdmin.from("payments").insert([
      {
        registration_id: registrationId,
        user_id: user.userId,
        montant: registration.montant,
        preuve_paiement_url: data.publicUrl,
        type_preuve: typePreuve,
        statut: "en_attente",
      },
    ])

    if (paymentError) {
      console.error("Erreur création paiement:", paymentError)
      return NextResponse.json({ message: "Erreur lors de l'enregistrement du paiement" }, { status: 400 })
    }

    // Mettre à jour le statut de l'inscription
    const { error: updateError } = await supabaseAdmin
      .from("registrations")
      .update({ statut: "payment_submitted" })
      .eq("id", registrationId)

    if (updateError) {
      console.error("Erreur mise à jour inscription:", updateError)
    }

    return NextResponse.json(
      {
        message: "Preuve de paiement téléchargée avec succès. Veuillez attendre la validation par l'administrateur.",
        payment: payment,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
