// scripts/resend-all-verifications.ts
import { config } from 'dotenv'
import { resolve } from 'path'

// ✅ Charger .env.local AVANT tout
config({ path: resolve(process.cwd(), '.env.local') })

// Vérifier que les variables sont chargées
console.log('Vérification des variables d\'environnement...')
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓' : '✗')
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✓' : '✗')
console.log('SMTP_USER:', process.env.SMTP_USER ? '✓' : '✗')
console.log('SMTP_PASS:', process.env.SMTP_PASS ? '✓' : '✗')
console.log('')

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Variables Supabase manquantes dans .env.local')
  process.exit(1)
}

import crypto from "crypto"
import nodemailer from "nodemailer"
import { createClient } from '@supabase/supabase-js'

// Créer le client Supabase
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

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

async function resendAllVerifications() {
  console.log("🔍 Recherche des utilisateurs non vérifiés...\n")
  
  const { data: users, error } = await supabaseAdmin
    .from("users")
    .select("id, email, nom, prenom")
    .eq("email_verified", false)

  if (error) {
    console.error("❌ Erreur Supabase:", error)
    return
  }

  if (!users || users.length === 0) {
    console.log("✅ Aucun utilisateur non vérifié trouvé")
    return
  }

  console.log(`📧 ${users.length} utilisateur(s) non vérifié(s) trouvé(s)\n`)

  for (const user of users) {
    try {
      const token = crypto.randomBytes(32).toString("hex")
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

      // Supprimer ancien token
      await supabaseAdmin
        .from("email_verifications")
        .delete()
        .eq("user_id", user.id)

      // Créer nouveau token
      await supabaseAdmin
        .from("email_verifications")
        .insert({
          user_id: user.id,
          email: user.email,
          confirmation_token: token,
          expires_at: expiresAt,
        })

      const confirmUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm-email?token=${token}`

      // Envoyer l'email
      await transporter.sendMail({
        from: `"Colloque International 3E" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: "✅ Confirmez votre inscription au Colloque 3E 2026",
        html: `
          <!DOCTYPE html>
          <html>
          <head><meta charset="utf-8"></head>
          <body style="font-family: Arial, sans-serif; background: #f3f4f6; padding: 40px;">
            <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <div style="background: linear-gradient(135deg, #2563eb, #1e40af); padding: 40px; text-align: center;">
                <h1 style="color: white; margin: 0;">Colloque 3E 2026</h1>
              </div>
              <div style="padding: 40px;">
                <p style="font-size: 16px; color: #1f2937;">
                  Bonjour <strong>${user.prenom} ${user.nom}</strong>,
                </p>
                <p style="color: #4b5563; line-height: 1.6;">
                  Suite à un problème technique, nous vous renvoyons le lien de confirmation de votre inscription.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${confirmUrl}" 
                     style="display: inline-block; background: #2563eb; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                    ✅ Confirmer mon email
                  </a>
                </div>
                <p style="font-size: 13px; color: #6b7280; word-break: break-all;">
                  Ou copiez ce lien : ${confirmUrl}
                </p>
                <p style="font-size: 12px; color: #ef4444; background: #fef2f2; padding: 10px; border-radius: 6px;">
                  ⏰ Ce lien expire dans 24 heures
                </p>
              </div>
              <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
                <p style="font-size: 13px; color: #6b7280; margin: 0;">
                  Colloque International 3E - 10-12 Avril 2026, Djerba
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      })

      console.log(`✅ ${user.email}`)
      
      // Pause de 1 seconde entre chaque email
      await new Promise(resolve => setTimeout(resolve, 1000))

    } catch (err: any) {
      console.error(`❌ ${user.email}: ${err.message}`)
    }
  }

  console.log("\n✅ Terminé !")
}

resendAllVerifications()
  .then(() => {
    console.log("\n👋 Script terminé avec succès")
    process.exit(0)
  })
  .catch((err) => {
    console.error("\n❌ Erreur fatale:", err)
    process.exit(1)
  })