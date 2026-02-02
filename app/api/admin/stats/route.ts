export const dynamic = 'force-dynamic';
import { headers } from 'next/headers';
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

export async function GET(request: NextRequest) {
  try {
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    // 1) Tous les participants
const { count: totalParticipants } = await supabaseAdmin
  .from("users")
  .select("*", { count: "exact", head: true })
  .eq("role", "participant")

// 2) Tous les participants ayant soumis au moins un résumé
const { data: participantsWithAbstracts } = await supabaseAdmin
  .from("abstracts")
  .select("user_id")

// Obtenir les IDs uniques
const uniqueAuthorsWithAbstracts = participantsWithAbstracts 
  ? [...new Set(participantsWithAbstracts.map(a => a.user_id))].length 
  : 0

// 3) Tous les participants n'ayant soumis ni résumé ni article
// D'abord, récupérer tous les participants ayant soumis un résumé OU un article
const { data: abstractAuthors } = await supabaseAdmin
  .from("abstracts")
  .select("user_id")

const { data: paperAuthors } = await supabaseAdmin
  .from("full_papers")
  .select("user_id")

// Combiner et obtenir les IDs uniques ayant soumis quelque chose
const totalAuteurs = new Set([
  ...(abstractAuthors?.map(a => a.user_id) || []),
  ...(paperAuthors?.map(p => p.user_id) || [])
])

// Participants sans soumission = Total - Ayant soumis
const totalVisiteurs = (totalParticipants || 0) - totalAuteurs.size


    

      // Compter tous les résumés soumis
    const { count: totalResumes } = await supabaseAdmin
    .from("abstracts")
    .select("*", { count: "exact", head: true })
    

    // Compter les résumés acceptés
    const { count: resumesAccepte } = await supabaseAdmin
    .from("abstracts")
    .select("*", { count: "exact", head: true })
    .eq("status", "accepte")

    // Compter tous les articles soumis
    const { count: totalarticles } = await supabaseAdmin
      .from("full_papers")
      .select("*", { count: "exact", head: true })
      

    // Compter les articles acceptés
    const { count: articleAccepte } = await supabaseAdmin
      .from("full_papers")
      .select("*", { count: "exact", head: true })
      .eq("status","accepte")
      
      // Compter toutes les inscriptions 
    const { count: totalInscriptions } = await supabaseAdmin
      .from("registrations")
      .select("*", { count: "exact", head: true })
    
      // Compter les inscriptions validées
    const { count: inscriptionsValidees } = await supabaseAdmin
      .from("registrations")
      .select("*", { count: "exact", head: true })
      .eq("statut", "validated")

    // Compter les inscriptions en attente (paiement en attente ou en cours de validation)
    const { count: inscriptionsEnAttentePayment } = await supabaseAdmin
      .from("registrations")
      .select("*", { count: "exact", head: true })
      .in("statut", ["payment_pending", "payment_submitted"])

    const stats = {
      totalParticipants: totalParticipants || 0,
      resumesAccepte: resumesAccepte || 0,
      articleAccepte: articleAccepte || 0,
      inscriptionsValidees: inscriptionsValidees || 0,
      inscriptionsEnAttente: inscriptionsEnAttentePayment || 0,
      totalarticles: totalarticles || 0,
      totalResumes: totalResumes || 0,
      totalInscriptions: totalInscriptions || 0,
      totalAuteurs: totalAuteurs.size || 0,
      totalVisiteurs: totalVisiteurs || 0,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
