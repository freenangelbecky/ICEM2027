export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { abstractId: string } }
) {
  try {
    const abstractId = params.abstractId

    if (!abstractId) {
      return NextResponse.json({ message: "ID manquant" }, { status: 400 })
    }

    const email = request.headers.get("X-User-Email")
    
    if (!email) {
      return NextResponse.json({ message: "Email requis" }, { status: 401 })
    }

    // Récup user
    const { data: user } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", email)
      .single()

    if (!user) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Chercher l'abstract
    const { data: abstract } = await supabaseAdmin
      .from("abstracts")
      .select("id, user_id, status")
      .eq("id", abstractId)
      .single()

    if (!abstract) {
      return NextResponse.json({ 
        message: "Abstract introuvable" 
      }, { status: 404 })
    }

    // Vérifier propriétaire
    if (abstract.user_id !== user.id) {
      return NextResponse.json({ 
        message: "Non autorisé" 
      }, { status: 403 })
    }

    // Vérifier statut
    if (abstract.status === "accepte") {
      return NextResponse.json({ 
        message: "Impossible de supprimer un abstract accepté" 
      }, { status: 403 })
    }

    // Supprimer co-auteurs (si table existe)
    await supabaseAdmin
      .from("abstract_coauthors")
      .delete()
      .eq("abstract_id", abstractId)

    // Supprimer l'abstract
    const { error: deleteError } = await supabaseAdmin
      .from("abstracts")
      .delete()
      .eq("id", abstractId)

    if (deleteError) {
      console.error("[DELETE ABSTRACT] Erreur:", deleteError)
      return NextResponse.json({ 
        message: "Erreur suppression",
        details: deleteError.message 
      }, { status: 500 })
    }

    return NextResponse.json({ 
      message: "Abstract supprimé avec succès" 
    }, { status: 200 })

  } catch (error: any) {
    console.error("[DELETE ABSTRACT] Erreur:", error)
    return NextResponse.json({ 
      message: "Erreur serveur",
      error: error.message 
    }, { status: 500 })
  }
}
