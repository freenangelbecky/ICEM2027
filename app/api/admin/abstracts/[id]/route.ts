export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"
import nodemailer from "nodemailer"
import { tr, getUserLang, type Lang } from "@/lib/i18n/server"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// Nodemailer pour confirmation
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

async function sendAcceptanceEmails(userData: any, abstractBefore: any, siteUrl: string, lang: Lang = "fr") {
  // Collecter tous les emails (auteur principal + co-auteurs)
  const emailRecipients: { email: string; name: string }[] = [
    { email: userData.email, name: `${userData.prenom} ${userData.nom}` }
  ]

  // Ajouter les co-auteurs si existe
  if (abstractBefore.coauthors && Array.isArray(abstractBefore.coauthors)) {
    abstractBefore.coauthors.forEach((coauthor: any) => {
      // Éviter les doublons
      if (coauthor.email && coauthor.email.toLowerCase() !== userData.email.toLowerCase()) {
        emailRecipients.push({ email: coauthor.email, name: coauthor.name })
      }
    })
  }

  // Envoyer l'email à chaque destinataire
  for (const recipient of emailRecipients) {
    await transporter.sendMail({
      from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
      to: recipient.email,
      subject: tr("Notification d'acceptation", lang),
      html: `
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
                ${tr("Bonjour", lang)} <strong>${recipient.name}</strong>,
              </p>
              
              <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                ${tr("Nous avons le plaisir de vous informer que votre résumé a été", lang)} <strong style="color: #10b981;">${tr("accepté", lang)}</strong> ${tr("par notre comité scientifique !", lang)}
              </p>
              
              <!-- Info Box -->
              <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
                <h3 style="color: #047857; margin: 0 0 15px 0; font-size: 16px;">${tr("📄 Détails de votre résumé", lang)}</h3>
                <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Titre :", lang)}</strong> ${abstractBefore.titre}</p>
                <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Auteur :", lang)}</strong> ${userData.prenom} ${userData.nom}</p>
                <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Institution :", lang)}</strong> ${userData.institution || 'Non spécifiée'}</p>
                <p style="margin: 5px 0; color: #065f46;"><strong>${tr("Date d'acceptation :", lang)}</strong> ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              
              <!-- Next Steps -->
              <div style="background: #dbeafe; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
                <h3 style="color: #1e40af; margin: 0 0 15px 0; font-size: 16px;">${tr("📋 Prochaines étapes", lang)}</h3>
                <ol style="color: #1e3a8a; margin: 0; padding-left: 20px; line-height: 1.8;">
                  <li>${tr("Connectez-vous à votre espace participant", lang)}</li>
                  <li>${tr("Soumettez votre article complet (format PDF)", lang)}</li>
                  <li>${tr("Téléchargez votre lettre d'acceptation depuis votre espace", lang)}</li>
                  
                  <li>${tr("Préparez votre présentation", lang)}</li>
                </ol>
              </div>
              
              <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 20px 0;">
                ${tr("Nous vous invitons à soumettre votre article complet dès que possible via votre espace participant.", lang)}
              </p>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 40px 0;">
                <a href="${siteUrl}/participant/dashboard" 
                   style="display: inline-block; background: #10b981; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
                  ${tr("Accéder à mon espace", lang)}
                </a>
              </div>
              
              <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
                ${tr("Nous vous remercions pour votre participation et nous réjouissons de vous accueillir au colloque.", lang)}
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
      `,
    })

    console.log(`📧 [ABSTRACT] ✅ Email d'acceptation envoyé à ${recipient.email}`)
  }
}

async function sendRejectionEmails(userData: any, abstractBefore: any, siteUrl: string, lang: Lang = "fr") {
  // Collecter tous les emails (auteur principal + co-auteurs)
  const emailRecipients: { email: string; name: string }[] = [
    { email: userData.email, name: `${userData.prenom} ${userData.nom}` }
  ]

  // Ajouter les co-auteurs si existe
  if (abstractBefore.coauthors && Array.isArray(abstractBefore.coauthors)) {
    abstractBefore.coauthors.forEach((coauthor: any) => {
      // Éviter les doublons
      if (coauthor.email && coauthor.email.toLowerCase() !== userData.email.toLowerCase()) {
        emailRecipients.push({ email: coauthor.email, name: coauthor.name })
      }
    })
  }

  // Envoyer l'email à chaque destinataire
  for (const recipient of emailRecipients) {
    await transporter.sendMail({
      from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
      to: recipient.email,
      subject: tr("Notification de refus", lang),
      html: `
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
                ${tr("Bonjour", lang)} <strong>${recipient.name}</strong>,
              </p>
              
              <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 30px 0;">
                ${tr("Nous vous remercions d'avoir soumis votre résumé pour le ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion.", lang)}
              </p>
              
              <!-- Info Box -->
              <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #6b7280; margin: 20px 0;">
                <h3 style="color: #374151; margin: 0 0 15px 0; font-size: 16px;">${tr("📄 Votre résumé", lang)}</h3>
                <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Titre :", lang)}</strong> ${abstractBefore.titre}</p>
                <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Auteur :", lang)}</strong> ${userData.prenom} ${userData.nom}</p>
                <p style="margin: 5px 0; color: #4b5563;"><strong>${tr("Institution :", lang)}</strong> ${userData.institution || 'Non spécifiée'}</p>
              </div>
              
              <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 20px 0;">
                ${tr("Après évaluation par notre comité scientifique, nous avons le regret de vous informer que votre résumé", lang)} <strong>${tr("n'a pas été retenu", lang)}</strong> ${tr("pour cette édition.", lang)}
              </p>
              
              
              
              <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 20px 0;">
                ${tr("Nous vous encourageons vivement à participer aux prochaines éditions de notre colloque et à d'autres événements scientifiques.", lang)}
              </p>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 40px 0;">
                <a href="${siteUrl}/participant/dashboard" 
                   style="display: inline-block; background: #3b82f6; color: white; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
                  ${tr("Accéder à mon espace", lang)}
                </a>
              </div>
              
              <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin: 30px 0 0 0;">
                ${tr("Nous vous remercions pour l'intérêt que vous portez à notre colloque et vous souhaitons beaucoup de succès dans vos recherches futures.", lang)}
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
      `,
    })

    console.log(`📧 [ABSTRACT] ✅ Email de refus envoyé à ${recipient.email}`)
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    console.log("[v0] PATCH request received for abstract update")

    const user = verifyAdminToken(request)
    if (!user) {
      console.log("[v0] Unauthorized access attempt")
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    const body = await request.json()
    const { status } = body
    const { id: abstractId } = params

    if (!status || !['accepte', 'refuse', 'en_attente'].includes(status)) {
      return NextResponse.json({ message: "Statut invalide" }, { status: 400 })
    }

    console.log("[v0] Updating abstract:", abstractId, "to status:", status)

    // Récupérer les informations de l'abstract AVANT la mise à jour
    const { data: abstractBefore, error: abstractFetchError } = await supabaseAdmin
      .from("abstracts")
      .select("titre, user_id, status, coauthors")
      .eq("id", abstractId)
      .single()

    if (abstractFetchError || !abstractBefore) {
      console.error("[v0] Abstract not found:", abstractFetchError)
      return NextResponse.json({ message: "Résumé non trouvé" }, { status: 404 })
    }

    // Récupérer les informations de l'utilisateur (auteur du résumé)
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("nom, prenom, email, institution, pays")
      .eq("id", abstractBefore.user_id)
      .single()

    if (userError || !userData) {
      console.error("[v0] User not found:", userError)
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Mettre à jour le statut de l'abstract
    const { data, error } = await supabaseAdmin
      .from("abstracts")
      .update({ status })
      .eq("id", abstractId)
      .select()

    if (error) {
      console.error("[v0] Supabase error:", error)
      return NextResponse.json({ message: "Erreur lors de la mise à jour", error: error.message }, { status: 400 })
    }

    console.log("[v0] Abstract updated successfully:", data)

    // ✅ ENVOYER EMAIL SEULEMENT SI LE STATUT A CHANGÉ
    const statusChanged = abstractBefore.status !== status

    if (statusChanged && (status === 'accepte' || status === 'refuse')) {
      try {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin
        
        // Email pour ACCEPTATION
        if (status === 'accepte') {
          await sendAcceptanceEmails(userData, abstractBefore, siteUrl, await getUserLang(supabaseAdmin, abstractBefore.user_id))
        }
        
        // Email pour REFUS
        if (status === 'refuse') {
          await sendRejectionEmails(userData, abstractBefore, siteUrl, await getUserLang(supabaseAdmin, abstractBefore.user_id))
        }

      } catch (emailError) {
        console.error(`📧 [ABSTRACT] ❌ Erreur email:`, (emailError as Error).message)
        // Ne bloque PAS la mise à jour même si email échoue
      }
    } else {
      console.log(`📧 [ABSTRACT] ℹ️ Pas d'email envoyé (statut: ${status}, changement: ${statusChanged})`)
    }

    return NextResponse.json({
      message: "Statut mis à jour avec succès",
      abstract: data,
      emailSent: statusChanged && (status === 'accepte' || status === 'refuse')
    })

  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ message: "Erreur serveur", error: String(error) }, { status: 500 })
  }
}