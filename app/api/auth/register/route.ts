import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { supabaseAdmin } from "@/lib/supabase-admin"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nom, prenom, email, password, institution, titre, telephone } = body

    // Vérifier si l'utilisateur existe déjà
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle()

    if (checkError && checkError.code !== "PGRST116") {
      console.error("Erreur Supabase (check):", checkError)
      return NextResponse.json({ message: "Erreur lors de la vérification de l'email" }, { status: 400 })
    }

    if (existingUser) {
      return NextResponse.json({ message: "Un utilisateur avec cet email existe déjà" }, { status: 400 })
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10)

    // Créer l'utilisateur dans Supabase
    const { data, error } = await supabaseAdmin.from("users").insert([
      {
        nom,
        prenom,
        email,
        password: hashedPassword,
        institution,
        titre: titre || null,
        telephone: telephone || null,
        role: "participant",
      },
    ])

    if (error) {
      console.error("Erreur Supabase (insert):", error)
      return NextResponse.json({ message: "Erreur lors de l'inscription : " + error.message }, { status: 400 })
    }

    return NextResponse.json({ message: "Inscription réussie" }, { status: 201 })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
