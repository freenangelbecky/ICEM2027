// app/api/auth/register/route.ts - CORRIGÉ avec callback Vercel
import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import nodemailer from "nodemailer"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { tr, getRequestLang } from "@/lib/i18n/server"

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

    // Validation
    if (!email || !password || !nom || !prenom || !pays) {
      return NextResponse.json({ message: "Champs manquants" }, { status: 400 })
    }

    // ✅ Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ message: "Email invalide" }, { status: 400 })
    }

    // ✅ Validation mot de passe
    if (password.length < 8) {
      return NextResponse.json({ message: "Le mot de passe doit contenir au moins 8 caractères" }, { status: 400 })
    }

    // Vérifier doublon
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id, email_verified")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle()

    if (existingUser) {
      if (existingUser.email_verified) {
        return NextResponse.json({ message: "Email déjà utilisé" }, { status: 400 })
      } else {
        // ✅ Compte existe mais email non vérifié - Permettre de renvoyer le mail
        return NextResponse.json({ 
          message: "Un compte existe déjà avec cet email. Vérifiez votre boîte mail pour confirmer votre inscription.",
          resendAvailable: true 
        }, { status: 400 })
      }
    }

    // Créer utilisateur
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
      console.error("[Register] Erreur insert:", error)
      return NextResponse.json({ message: "Erreur lors de la création du compte" }, { status: 400 })
    }

    const newUser = data
    const lang = getRequestLang(request)
    // Mémorise la langue choisie (colonne facultative « langue » ; l'erreur est ignorée si elle n'existe pas)
    try { await supabaseAdmin.from("users").update({ langue: lang }).eq("id", newUser.id) } catch {}
    console.log("[Register] User créé:", newUser.id, newUser.email)

    // Générer token de confirmation (valide 24h)
    const confirmationToken = crypto.randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    await supabaseAdmin.from("email_verifications").upsert([{
      user_id: newUser.id,
      email: email.toLowerCase().trim(),
      confirmation_token: confirmationToken,
      expires_at: expiresAt,
    }])

    console.log("[Register] Token créé:", confirmationToken.slice(0, 10) + "...")

    // ✅ URL de confirmation pointe vers /auth/confirm-email
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin
    const confirmUrl = `${siteUrl}/auth/confirm-email?token=${confirmationToken}`

    // Envoyer email de confirmation
    try {
      await transporter.sendMail({
        from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
        to: email,
        subject: tr("✅ Confirmez votre inscription à ICEM 2027", lang),
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
            <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 30px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 28px;">${tr("Bienvenue à ICEM 2027", lang)}</h1>
                <p style="color: #dbeafe; margin: 10px 0 0 0;">${tr("Confirmez votre inscription", lang)}</p>
              </div>
              
              <!-- Content -->
              <div style="padding: 40px 30px;">
                <p style="font-size: 16px; color: #1f2937; margin: 0 0 20px 0;">
                  ${tr("Bonjour", lang)} <strong>${prenom} ${nom}</strong>,
                </p>
                
                <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                  ${tr("Merci pour votre inscription au", lang)} <strong>${tr("ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion", lang)}</strong> ${tr("qui se tiendra à Djerba du 16 au 18 avril 2027.", lang)}
                </p>
                
                <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                  ${tr("Pour activer votre compte et accéder à votre espace participant, veuillez confirmer votre adresse email en cliquant sur le bouton ci-dessous :", lang)}
                </p>
                
                <!-- Button -->
                <div style="text-align: center; margin: 40px 0;">
                  <a href="${confirmUrl}" 
                     style="display: inline-block; background: #2563eb; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.3);">
                    ${tr("✅ Confirmer mon email", lang)}
                  </a>
                </div>
                
                <div style="background: #f9fafb; border-left: 4px solid #2563eb; padding: 20px; margin: 30px 0; border-radius: 4px;">
                  <p style="margin: 0; font-size: 14px; color: #6b7280;">
                    <strong>${tr("💡 Si le bouton ne fonctionne pas", lang)}</strong>${tr(", copiez ce lien dans votre navigateur :", lang)}
                  </p>
                  <p style="margin: 10px 0 0 0; font-size: 13px; color: #2563eb; word-break: break-all;">
                    ${confirmUrl}
                  </p>
                </div>
                
                <!-- Info -->
                <div style="background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; font-size: 13px; color: #92400e;">
                    ⏰ <strong>${tr("Important :", lang)}</strong> ${tr("Ce lien est valide pendant 24 heures.", lang)}
                  </p>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
                  ${tr("Après confirmation, vous pourrez :", lang)}
                </p>
                <ul style="font-size: 14px; color: #6b7280; line-height: 1.8;">
                  <li>${tr("Soumettre vos résumés et articles", lang)}</li>
                  <li>${tr("Finaliser votre inscription au colloque", lang)}</li>
                  <li>${tr("Accéder au programme et aux informations pratiques", lang)}</li>
                </ul>
              </div>
              
              <!-- Footer -->
              <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
                  <strong>${tr("ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion", lang)}</strong><br>
                  ${tr("16, 17, 18 avril 2027, Djerba, Tunisie", lang)}
                </p>
                <p style="margin: 10px 0 0 0; font-size: 13px; color: #9ca3af;">
                  ${tr("Unité de Recherche 3E – Économie, Entreprise et Environnement", lang)}<br>
                  <a href="mailto:Colloque3eisgg@gmail.com" style="color: #2563eb; text-decoration: none;">${tr("Colloque3eisgg@gmail.com", lang)}</a>
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      })

      console.log("[Register] Email envoyé à:", email)
    } catch (emailError: any) {
      console.error("[Register] Erreur email:", emailError.message)
      // Ne pas bloquer l'inscription si l'email échoue
    }

    return NextResponse.json({
      message: "✅ Inscription réussie ! Vérifiez votre email (aussi spam/promotions) pour confirmer votre compte.",
      userId: newUser.id,
    }, { status: 201 })

  } catch (error: any) {
    console.error("[Register] Error:", error.message)
    return NextResponse.json({ 
      message: error.message || "Erreur serveur lors de l'inscription" 
    }, { status: 500 })
  }
}