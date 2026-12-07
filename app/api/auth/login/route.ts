import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    const { data: user, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle()
console.log("LOGIN DEBUG:", { error, found: !!user }) 
    if (error || !user) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    // 🔒 VÉRIFIE EMAIL
    if (!user.email_verified) {
      return NextResponse.json({
        message: "Confirmez votre email via le lien reçu par mail.",
        needsEmailVerification: true
      }, { status: 403 })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET!,
      { expiresIn: "24h" }
    )

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      token,
      user: userWithoutPassword,
    })

  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
