export const dynamic = "force-dynamic"

import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.from("content").select("data").eq("type", "call_for_papers").single()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Contenu non trouvé" }, { status: 404 })
    }

    return NextResponse.json(data?.data || {})
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
