import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded.role === "admin" ? decoded : null
  } catch {
    return null
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()
    const { statut, raison_rejet } = body
    const paymentId = params.id

    if (!statut || !["validee", "rejetee"].includes(statut)) {
      return NextResponse.json({ message: "Statut invalide" }, { status: 400 })
    }

    // Récupérer le paiement et l'inscription
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from("payments")
      .select("id, registration_id")
      .eq("id", paymentId)
      .maybeSingle()

    if (paymentError || !payment) {
      return NextResponse.json({ message: "Paiement non trouvé" }, { status: 404 })
    }

    // Mettre à jour le paiement
    const { error: updatePaymentError } = await supabaseAdmin
      .from("payments")
      .update({
        statut,
        raison_rejet: statut === "rejetee" ? raison_rejet : null,
        date_validation: new Date().toISOString(),
      })
      .eq("id", paymentId)

    if (updatePaymentError) {
      console.error("Erreur mise à jour paiement:", updatePaymentError)
      return NextResponse.json({ message: "Erreur lors de la mise à jour du paiement" }, { status: 400 })
    }

    // Mettre à jour l'inscription
    const newStatus = statut === "validee" ? "validated" : "rejected"
    const { error: updateRegError } = await supabaseAdmin
      .from("registrations")
      .update({ statut: newStatus })
      .eq("id", payment.registration_id)

    if (updateRegError) {
      console.error("Erreur mise à jour inscription:", updateRegError)
    }

    return NextResponse.json({
      message: `Paiement ${statut} avec succès`,
      payment,
    })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
