export const dynamic = "force-dynamic"
export const runtime = "nodejs"

import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"
import nodemailer from "nodemailer"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// Nodemailer pour notifications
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
    console.log("[v0] PATCH request received for paper update")

    const user = verifyAdminToken(request)
    if (!user) {
      console.log("[v0] Unauthorized access attempt")
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()
    const { status } = body
    const { id: paperId } = params

    if (!status || !['accepte', 'refuse', 'en_attente'].includes(status)) {
      return NextResponse.json({ message: "status invalide" }, { status: 400 })
    }

    console.log("[v0] Updating paper:", paperId, "to status:", status)

    // Récupérer les informations de l'article AVANT la mise à jour
    const { data: paperBefore, error: paperFetchError } = await supabaseAdmin
      .from("full_papers")
      .select("titre, user_id, status")
      .eq("id", paperId)
      .single()

    if (paperFetchError || !paperBefore) {
      console.error("[v0] Paper not found:", paperFetchError)
      return NextResponse.json({ message: "Article non trouvé" }, { status: 404 })
    }

    // Récupérer les informations de l'utilisateur (auteur de l'article)
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("nom, prenom, email, institution, pays")
      .eq("id", paperBefore.user_id)
      .single()

    if (userError || !userData) {
      console.error("[v0] User not found:", userError)
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Mettre à jour le status de l'article
    const { data, error } = await supabaseAdmin
      .from("full_papers")
      .update({ status })
      .eq("id", paperId)
      .select()

    if (error) {
      console.error("[v0] Supabase error:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour", error: error.message }, { status: 400 })
    }

    console.log("[v0] Paper updated successfully:", data)

    // ✅ ENVOYER EMAIL SEULEMENT SI LE status A CHANGÉ
    const statusChanged = paperBefore.status !== status

    if (statusChanged && (status === 'accepte' || status === 'refuse')) {
      try {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        
        // Email pour ACCEPTATION
        if (status === 'accepte') {
          await transporter.sendMail({
            from: `"Colloque International en Économie et Gestion" <${process.env.SMTP_USER}>`,
            to: userData.email,
            subject: `Décision concernant votre article`,
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
                <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
                  
                  <!-- Header Success -->
                  <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 30px; text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
                    <h1 style="color: white; margin: 0; font-size: 28px;">Félicitations !</h1>
                    <p style="color: #d1fae5; margin: 10px 0 0 0; font-size: 16px;">Votre article a été accepté</p>
                  </div>
                  
                  <!-- Content -->
                  <div style="padding: 40px 30px;">
                    <p style="font-size: 16px; color: #1f2937; margin: 0 0 20px 0;">
                      Bonjour <strong>${userData.prenom} ${userData.nom}</strong>,
                    </p>
                    
                    <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                      Nous avons le plaisir de vous informer que votre communication a été <strong style="color: #10b981;">acceptée</strong> par notre comité scientifique !
                    </p>
                    
                    <!-- Info Box -->
                    <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
                      <h3 style="color: #047857; margin: 0 0 15px 0; font-size: 16px;">📄 Détails de votre communication</h3>
                      <p style="margin: 5px 0; color: #065f46;"><strong>Titre :</strong> ${paperBefore.titre}</p>
                      <p style="margin: 5px 0; color: #065f46;"><strong>Auteur :</strong> ${userData.prenom} ${userData.nom}</p>
                      <p style="margin: 5px 0; color: #065f46;"><strong>Institution :</strong> ${userData.institution || 'Non spécifiée'}</p>
                      <p style="margin: 5px 0; color: #065f46;"><strong>Date d'acceptation :</strong> ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    
                    <!-- Next Steps -->
                    <div style="background: #dbeafe; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
                      <h3 style="color: #1e40af; margin: 0 0 15px 0; font-size: 16px;">📋 Prochaines étapes</h3>
                      <ol style="color: #1e3a8a; margin: 0; padding-left: 20px; line-height: 1.8;">
                        <li>Téléchargez votre lettre d'acceptation depuis votre espace</li>
                        <li>Finalisez votre inscription au colloque</li>
                        <li>Préparez votre présentation (15-20 minutes)</li>
                        <li>Consultez le programme du colloque</li>
                      </ol>
                    </div>
                    
                    
                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 40px 0;">
                      <a href="${siteUrl}/participant/dashboard" 
                         style="display: inline-block; background: #10b981; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
                        📥 Accéder à mon espace
                      </a>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
                      Nous vous remercions pour votre contribution et nous réjouissons de vous accueillir au colloque à Djerba.
                    </p>
                  </div>
                  
                  <!-- Footer -->
                  <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
                      <strong>Colloque International en Économie et Gestion</strong><br>
                      3ème Édition - 10-12 Avril 2026, Djerba, Tunisie
                    </p>
                    <p style="margin: 10px 0 0 0; font-size: 13px; color: #9ca3af;">
                      Unité de Recherche 3E - ISG Gabès<br>
                      <a href="mailto:colloque3eisgg@gmail.com" style="color: #3b82f6; text-decoration: none;">colloque3eisgg@gmail.com</a>
                    </p>
                  </div>
                </div>
              </body>
              </html>
            `,
          })

          console.log(`📧 [PAPER] ✅ Email d'acceptation envoyé à ${userData.email}`)
        }
        
        // Email pour REFUS
        if (status === 'refuse') {
          await transporter.sendMail({
            from: `"Colloque International en Économie et Gestion" <${process.env.SMTP_USER}>`,
            to: userData.email,
            subject: `Décision concernant votre article`,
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
                  <div style="background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">Notification de décision</h1>
                    <p style="color: #e5e7eb; margin: 10px 0 0 0; font-size: 16px;">concernant votre article</p>
                  </div>
                  
                  <!-- Content -->
                  <div style="padding: 40px 30px;">
                    <p style="font-size: 16px; color: #1f2937; margin: 0 0 20px 0;">
                      Bonjour <strong>${userData.prenom} ${userData.nom}</strong>,
                    </p>
                    
                    <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                      Nous vous remercions d'avoir soumis votre communication pour le Colloque International en Économie et Gestion - 3ème Édition.
                    </p>
                    
                    <!-- Info Box -->
                    <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #6b7280; margin: 20px 0;">
                      <h3 style="color: #374151; margin: 0 0 15px 0; font-size: 16px;">📄 Votre communication</h3>
                      <p style="margin: 5px 0; color: #4b5563;"><strong>Titre :</strong> ${paperBefore.titre}</p>
                      <p style="margin: 5px 0; color: #4b5563;"><strong>Auteur :</strong> ${userData.prenom} ${userData.nom}</p>
                      <p style="margin: 5px 0; color: #4b5563;"><strong>Institution :</strong> ${userData.institution || 'Non spécifiée'}</p>
                    </div>
                    
                    <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 20px 0;">
                      Après évaluation approfondie par notre comité scientifique, nous avons le regret de vous informer que votre communication <strong>n'a pas été retenue</strong> pour publication dans les actes du colloque.
                    </p>
                    
                    <div style="background: #fef3c7; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                      <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.6;">
                        ℹ️ Cette décision ne reflète en rien la qualité de votre recherche. Le comité scientifique a dû faire des choix difficiles en raison du nombre élevé de soumissions et des exigences éditoriales des actes.
                      </p>
                    </div>
                    
                    <div style="background: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
                      <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 15px;">💡 Suggestions</h3>
                      <ul style="color: #1e3a8a; margin: 0; padding-left: 20px; line-height: 1.8;">

                        <li>Nous vous encourageons à participer aux futures éditions</li>
                        <li>Vous pouvez assister au colloque en tant qu'auditeur libre</li>
                      </ul>
                    </div>
                    
                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 40px 0;">
                      <a href="${siteUrl}/participant/dashboard" 
                         style="display: inline-block; background: #3b82f6; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
                        Accéder à mon espace
                      </a>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
                      Nous vous remercions pour votre intérêt et vous souhaitons beaucoup de succès dans vos projets de recherche futurs.
                    </p>
                  </div>
                  
                  <!-- Footer -->
                  <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
                      <strong>Colloque International en Économie et Gestion</strong><br>
                      3ème Édition - 10-12 Avril 2026, Djerba, Tunisie
                    </p>
                    <p style="margin: 10px 0 0 0; font-size: 13px; color: #9ca3af;">
                      Unité de Recherche 3E - ISG Gabès<br>
                      <a href="mailto:colloque3eisgg@gmail.com" style="color: #3b82f6; text-decoration: none;">colloque3eisgg@gmail.com</a>
                    </p>
                  </div>
                </div>
              </body>
              </html>
            `,
          })

          console.log(`📧 [PAPER] ✅ Email de refus envoyé à ${userData.email}`)
        }

      } catch (emailError) {
        console.error(`📧 [PAPER] ❌ Erreur email:`, (emailError as Error).message)
        // Ne bloque PAS la mise à jour même si email échoue
      }
    } else {
      console.log(`📧 [PAPER] ℹ️ Pas d'email envoyé (status: ${status}, changement: ${statusChanged})`)
    }

    return NextResponse.json({
      message: "status mis à jour avec succès",
      paper: data,
      emailSent: statusChanged && (status === 'accepte' || status === 'refuse')
    })

  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ message: "Erreur serveur", error: String(error) }, { status: 500 })
  }
}