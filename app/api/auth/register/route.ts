import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import nodemailer from "nodemailer"
import { supabaseAdmin } from "@/lib/supabase-admin"

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER!,
    pass: process.env.SMTP_PASS!,
  },
  tls: { rejectUnauthorized: false }
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nom, prenom, email, password, institution, pays, titre, telephone } = body

    if (!email || !password || !nom || !prenom || !pays) {
      return NextResponse.json({ message: "Champs manquants" }, { status: 400 })
    }

    // Doublon
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle()

    if (existingUser) {
      return NextResponse.json({ message: "Email déjà utilisé" }, { status: 400 })
    }

    // Créer user
    const hashedPassword = await bcrypt.hash(password, 12)
    const { data, error } = await supabaseAdmin
      .from("users")
      .insert([{
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        institution: institution?.trim() || null,
        pays: pays || null,
        titre: titre || null,
        telephone: telephone?.trim() || null,
        role: "participant",
        email_verified: false,
      }])
      .select()
      .single()

    if (error || !data) {
      console.error("Erreur insert:", error)
      return NextResponse.json({ message: "Erreur création compte" }, { status: 400 })
    }

    const newUser = data

    // Token (24h)
    const confirmationToken = crypto.randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    await supabaseAdmin.from("email_verifications").upsert([{
      user_id: newUser.id,
      email: email.toLowerCase().trim(),
      confirmation_token: confirmationToken,
      expires_at: expiresAt,
    }])

    // Email
    const confirmUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm-email?token=${confirmationToken}`
    await transporter.sendMail({
      from: `"Colloque International 
en Économie et Gestion" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `Confirmez votre email - ${confirmationToken.slice(0, 8)}`,
      html: `
        <div style="font-family: Arial; max-width: 600px; margin: 0 auto; padding: 40px;">
          <h1 style="color: #2563eb;">Confirmez votre inscription</h1>
          <p>Bonjour <strong>${prenom} ${nom}</strong>,</p>
          <p>Cliquez pour vérifier votre email :</p>
          <a href="${confirmUrl}" style="background: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            ✅ Confirmer mon email
          </a>
          <p style="color: #666; margin-top: 20px;"><small>Lien valide 24h</small></p>
        </div>
      `,
    })

    return NextResponse.json({
      message: "Inscription réussie ! Vérifiez votre email.",
      userId: newUser.id,
    }, { status: 201 })

  } catch (error: any) {
    console.error("Register error:", error.message)
    return NextResponse.json({ message: error.message || "Erreur serveur" }, { status: 500 })
  }
}
