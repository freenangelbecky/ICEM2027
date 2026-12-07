import { randomUUID } from "node:crypto"
import { type NextRequest, NextResponse } from "next/server"
import { getRequestUser } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { getStorageObjectPath } from "@/lib/storage"

export async function POST(request: NextRequest) {
  let uploadedPath: string | null = null

  try {
    const tokenUser = getRequestUser(request)
    if (!tokenUser) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    const formData = await request.formData()
    const registrationId = formData.get("registrationId")
    const typePreuve = formData.get("typePreuve")
    const fileValue = formData.get("file")
    const file = fileValue instanceof File ? fileValue : null

    if (typeof registrationId !== "string" || !registrationId ||
        typeof typePreuve !== "string" || !typePreuve) {
      return NextResponse.json(
        { message: "Type de preuve ou inscription manquant" },
        { status: 400 },
      )
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("id", tokenUser.userId)
      .single()

    if (userError || !user) {
      return NextResponse.json({ message: "Utilisateur introuvable" }, { status: 401 })
    }

    const { data: registration, error: registrationError } = await supabaseAdmin
      .from("registrations")
      .select("id, user_id, montant")
      .eq("id", registrationId)
      .single()

    if (registrationError || !registration) {
      return NextResponse.json({ message: "Inscription introuvable" }, { status: 404 })
    }

    if (user.role !== "admin" && registration.user_id !== user.id) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 403 })
    }

    const { data: existingPayment, error: existingPaymentError } = await supabaseAdmin
      .from("payments")
      .select("id, preuve_paiement_url")
      .eq("registration_id", registrationId)
      .maybeSingle()

    if (existingPaymentError) {
      console.error("Erreur récupération paiement existant:", existingPaymentError)
      return NextResponse.json({ message: "Erreur lors de la récupération du paiement" }, { status: 500 })
    }

    const storedProof = existingPayment?.preuve_paiement_url ?? null
    const existingProofPath = getStorageObjectPath(storedProof, "payment-proofs")
    if (storedProof && !existingProofPath) {
      return NextResponse.json({ message: "Chemin du justificatif existant invalide" }, { status: 500 })
    }

    let proofPath = existingProofPath
    let previousPath: string | null = null

    if (file) {
      if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
        return NextResponse.json({ message: "Format de justificatif non pris en charge" }, { status: 400 })
      }
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ message: "Le justificatif ne doit pas dépasser 10 MB" }, { status: 400 })
      }

      const safeFileName = file.name.replace(/[^\w.-]/g, "_").slice(0, 120)
      uploadedPath = `${registration.user_id}/${randomUUID()}_${safeFileName}`

      const { error: uploadError } = await supabaseAdmin.storage
        .from("payment-proofs")
        .upload(uploadedPath, file, { upsert: false })

      if (uploadError) {
        console.error("Erreur upload justificatif:", uploadError)
        return NextResponse.json({ message: "Erreur upload fichier" }, { status: 500 })
      }

      previousPath = existingProofPath
      proofPath = uploadedPath
    }

    const paymentData = {
      user_id: registration.user_id,
      registration_id: registrationId,
      type_preuve: typePreuve,
      preuve_paiement_url: proofPath,
      montant: registration.montant,
      statut: "en_attente",
    }

    const writeResult = existingPayment
      ? await supabaseAdmin
          .from("payments")
          .update(paymentData)
          .eq("id", existingPayment.id)
      : await supabaseAdmin.from("payments").insert(paymentData)

    if (writeResult.error) {
      console.error("Erreur enregistrement paiement:", writeResult.error)
      if (uploadedPath) {
        const { error: cleanupError } = await supabaseAdmin.storage
          .from("payment-proofs")
          .remove([uploadedPath])
        if (cleanupError) {
          console.error("Erreur suppression du justificatif orphelin:", cleanupError)
        }
      }
      return NextResponse.json({ message: "Erreur lors de l'enregistrement du paiement" }, { status: 500 })
    }

    if (proofPath) {
      const { error: registrationUpdateError } = await supabaseAdmin
        .from("registrations")
        .update({ statut: "payment_submitted" })
        .eq("id", registrationId)

      if (registrationUpdateError) {
        console.error("Erreur mise à jour statut inscription:", registrationUpdateError)
        return NextResponse.json({ message: "Paiement enregistré, mais statut d'inscription non mis à jour" }, { status: 500 })
      }
    }

    if (uploadedPath && previousPath && previousPath !== uploadedPath) {
      const { error: oldFileDeleteError } = await supabaseAdmin.storage
        .from("payment-proofs")
        .remove([previousPath])
      if (oldFileDeleteError) {
        console.error("Erreur suppression de l'ancien justificatif:", oldFileDeleteError)
      }
    }

    return NextResponse.json({
      success: true,
      ...(existingPayment ? { updated: true } : { created: true }),
    })
  } catch (error) {
    console.error("[PAYMENT UPLOAD ERROR]", error)
    if (uploadedPath) {
      const { error: cleanupError } = await supabaseAdmin.storage
        .from("payment-proofs")
        .remove([uploadedPath])
      if (cleanupError) {
        console.error("Erreur suppression du justificatif orphelin:", cleanupError)
      }
    }
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
