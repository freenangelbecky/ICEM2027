import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Trouver l'utilisateur dans Supabase
    const { data: user, error } = await supabaseAdmin.from("users").select("*").eq("email", email).maybeSingle()

    if (error && error.code !== "PGRST116") {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur lors de la connexion" }, { status: 500 })
    }

    if (!user) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    // Vérifier le mot de passe
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    // Créer le token JWT
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" })

    // Retourner les données utilisateur (sans le mot de passe)
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      token,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("Erreur serveur:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
