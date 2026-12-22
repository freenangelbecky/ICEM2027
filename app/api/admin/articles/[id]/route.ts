export const dynamic = "force-dynamic"
export const runtime = "nodejs"

import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"
import nodemailer from "nodemailer"
import { getRequestUser } from "@/lib/auth"
import { tr, getUserLang, type Lang } from "@/lib/i18n/server"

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

async function verifyAdminToken(request: NextRequest) {
  const tokenUser = getRequestUser(request)
  if (!tokenUser) return null

  const { data: user, error } = await supabaseAdmin
    .from("users")
    .select("role")
    .eq("id", tokenUser.userId)
    .single()

  return !error && user?.role === "admin" ? tokenUser : null
}

// ✅ Helper pour générer l'email d'acceptation avec le nom du destinataire
function generateAcceptanceEmailHTML(recipientPrenom: string, recipientNom: string, paperBefore: any, userData: any, siteUrl: string, lang: Lang = "fr") {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
      <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
        
       <h1 style="color: #10b981; font-size: 24px; margin-bottom: 20px;">
    ${tr("📄 Notification d'acceptation", lang)}
  </h1>
  
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
          <p style="font-size: 16px; color: #1f2937; margin: 0 0 20px 0;">
            ${tr("Bonjour", lang)} <strong>${recipientPrenom} ${recipientNom}</strong>,
          </p>
          
          <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
            ${tr("Nous avons le plaisir de vous informer que votre communication a été", lang)} <strong style="color: #10b981;">${tr("acceptée", lang)}</strong> ${tr("par notre comité scientifique !", lang)}
          </p>
          
          <!-- Info Box -->
          <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
            <h3 style="color: #047857; margin: 0 0 15px 0; font-size: 16px;">${tr("📄 Détails de votre communication", lang)}</h3>
            <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Titre :", lang)}</strong> ${paperBefore.titre}</p>
            <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Auteur principal :", lang)}</strong> ${userData.prenom} ${userData.nom}</p>
            <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Institution :", lang)}</strong> ${userData.institution || 'Non spécifiée'}</p>
            <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Date d'acceptation :", lang)}</strong> ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          
          <!-- Next Steps -->
          <div style="background: #dbeafe; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
            <h3 style="color: #1e40af; margin: 0 0 15px 0; font-size: 16px;">${tr("📋 Prochaines étapes", lang)}</h3>
            <ol style="color: #1e3a8a; margin: 0; padding-left: 20px; line-height: 1.8;">
              <li>${tr("Connectez-vous à votre espace participant", lang)}</li>
              <li>${tr("Téléchargez votre lettre d'acceptation depuis votre espace", lang)}</li>
              <li>${tr("Finalisez votre inscription au colloque", lang)}</li>
              <li>${tr("Préparez votre présentation (15-20 minutes)", lang)}</li>
              <li>${tr("Consultez le programme du colloque", lang)}</li>
            </ol>
          </div>
          
          
          <!-- CTA Button -->
          <div style="text-align: center; margin: 40px 0;">
            <a href="${siteUrl}/participant/dashboard" 
               style="display: inline-block; background: #10b981; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
              ${tr("📥 Accéder à mon espace", lang)}
            </a>
          </div>
          
          <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
            ${tr("Nous vous remercions pour votre contribution et nous réjouissons de vous accueillir au colloque à Djerba.", lang)}
          </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
            <strong>${tr("ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion", lang)}</strong><br>
            ${tr("16, 17, 18 avril 2027, Djerba, Tunisie", lang)}
          </p>
          <p style="margin: 10px 0 0 0; font-size: 13px; color: #9ca3af;">
            ${tr("Unité de Recherche 3E – Économie, Entreprise et Environnement", lang)}<br>
            <a href="mailto:Colloque3eisgg@gmail.com" style="color: #3b82f6; text-decoration: none;">${tr("Colloque3eisgg@gmail.com", lang)}</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

// ✅ Helper pour générer l'email de refus avec le nom du destinataire
function generateRejectionEmailHTML(recipientPrenom: string, recipientNom: string, paperBefore: any, userData: any, siteUrl: string, lang: Lang = "fr") {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
      <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
        
        <h1 style="color: #10b981; font-size: 24px; margin-bottom: 20px;">
    ${tr("📄 Notification de refus", lang)}
  </h1>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
          <p style="font-size: 16px; color: #1f2937; margin: 0 0 20px 0;">
            ${tr("Bonjour", lang)} <strong>${recipientPrenom} ${recipientNom}</strong>,
          </p>
          
          <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
            ${tr("Nous vous remercions d'avoir soumis votre communication pour le ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion.", lang)}
          </p>
          
          <!-- Info Box -->
          <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #6b7280; margin: 20px 0;">
            <h3 style="color: #374151; margin: 0 0 15px 0; font-size: 16px;">${tr("📄 Votre communication", lang)}</h3>
            <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Titre :", lang)}</strong> ${paperBefore.titre}</p>
            <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Auteur principal :", lang)}</strong> ${userData.prenom} ${userData.nom}</p>
            <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Institution :", lang)}</strong> ${userData.institution || 'Non spécifiée'}</p>
          </div>
          
          <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 20px 0;">
            ${tr("Après évaluation approfondie par notre comité scientifique, nous avons le regret de vous informer que votre communication", lang)} <strong>${tr("n'a pas été retenue", lang)}</strong> ${tr("pour publication dans les actes du colloque.", lang)}
          </p>
          
          <div style="background: #fef3c7; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
            <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.6;">
              ${tr("ℹ️ Cette décision ne reflète en rien la qualité de votre recherche. Le comité scientifique a dû faire des choix difficiles en raison du nombre élevé de soumissions et des exigences éditoriales des actes.", lang)}
            </p>
          </div>
          
          <div style="background: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
            <h3 style="color: #1e40af; margin: 0 0 10px 0; font-size: 15px;">${tr("💡 Suggestions", lang)}</h3>
            <ul style="color: #1e3a8a; margin: 0; padding-left: 20px; line-height: 1.8;">
              <li>${tr("Nous vous encourageons à participer aux futures éditions", lang)}</li>
              <li>${tr("Vous pouvez assister au colloque en tant qu'auditeur libre", lang)}</li>
            </ul>
          </div>
          
          <!-- CTA Button -->
          <div style="text-align: center; margin: 40px 0;">
            <a href="${siteUrl}/participant/dashboard" 
               style="display: inline-block; background: #3b82f6; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
              ${tr("Accéder à mon espace", lang)}
            </a>
          </div>
          
          <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
            ${tr("Nous vous remercions pour votre intérêt et vous souhaitons beaucoup de succès dans vos projets de recherche futurs.", lang)}
          </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280;">
            <strong>${tr("ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion", lang)}</strong><br>
            ${tr("16, 17, 18 avril 2027, Djerba, Tunisie", lang)}
          </p>
          <p style="margin: 10px 0 0 0; font-size: 13px; color: #9ca3af;">
            ${tr("Unité de Recherche 3E – Économie, Entreprise et Environnement", lang)}<br>
            <a href="mailto:Colloque3eisgg@gmail.com" style="color: #3b82f6; text-decoration: none;">${tr("Colloque3eisgg@gmail.com", lang)}</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    console.log("[v0] PATCH request received for paper update")

    const user = await verifyAdminToken(request)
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
      .select("titre, user_id, status, coauthors")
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

    // ✅ Construire la liste complète des destinataires avec leurs noms
    const recipients: { email: string; prenom: string; nom: string }[] = [
      {
        email: userData.email,
        prenom: userData.prenom,
        nom: userData.nom,
      },
    ]

    // Ajouter les co-auteurs
    if (Array.isArray(paperBefore.coauthors) && paperBefore.coauthors.length > 0) {
      const validCoauthors = paperBefore.coauthors.filter(
        (author: any) => author?.email && author.email.trim() !== ""
      )
      validCoauthors.forEach((author: any) => {
        recipients.push({
          email: author.email,
          prenom: author.prenom || author.name?.split(" ")[0] || "Collègue",
          nom: author.nom || author.name?.split(" ").slice(1).join(" ") || "",
        })
      })
    }

    console.log("[v0] Recipients for email:", recipients.map((r) => r.email))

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
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin
        
        const userLang = await getUserLang(supabaseAdmin, paperBefore.user_id)

        // ✅ Envoyer un email PERSONNALISÉ à chaque destinataire
        for (const recipient of recipients) {
          try {
            if (status === 'accepte') {
              const emailHTML = generateAcceptanceEmailHTML(
                recipient.prenom,
                recipient.nom,
                paperBefore,
                userData,
                siteUrl,
                userLang
              )
              
              await transporter.sendMail({
                from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
                to: recipient.email,
                subject: tr("Notification d'acceptation", userLang),
                html: emailHTML,
              })

              console.log(`📧 [PAPER] ✅ Email d'acceptation envoyé à ${recipient.prenom} ${recipient.nom} (${recipient.email})`)
            }
            
            if (status === 'refuse') {
              const emailHTML = generateRejectionEmailHTML(
                recipient.prenom,
                recipient.nom,
                paperBefore,
                userData,
                siteUrl,
                userLang
              )
              
              await transporter.sendMail({
                from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
                to: recipient.email,
                subject: tr("Notification de refus", userLang),
                html: emailHTML,
              })

              console.log(`📧 [PAPER] ✅ Email de refus envoyé à ${recipient.prenom} ${recipient.nom} (${recipient.email})`)
            }
          } catch (singleEmailError) {
            console.error(`📧 [PAPER] ❌ Erreur email pour ${recipient.email}:`, (singleEmailError as Error).message)
            // Continue avec le prochain destinataire même si l'email échoue
          }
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