import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { randomUUID } from "node:crypto"
import { getRequestUser } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { createSignedStorageUrl } from "@/lib/storage"
import { tr, getRequestLang } from "@/lib/i18n/server"

// ✅ Configuration transporter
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

/* -----------------------------------
   Vérification utilisateur
----------------------------------- */
async function getCurrentUser(request: NextRequest) {
  const authUser = getRequestUser(request)
  if (!authUser) return null

  const { data } = await supabaseAdmin
    .from("users")
    .select("id, email, prenom, nom, role")
    .eq("id", authUser.userId)
    .single()

  return data ?? null
}

/* -----------------------------------
   POST – Soumettre un article (UPLOAD)
----------------------------------- */
export async function POST(request: NextRequest) {
  const lang = getRequestLang(request)
  try {
    const user = await getCurrentUser(request)
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    const formData = await request.formData()

    const abstractId = formData.get("abstract_id") as string
    const titre = formData.get("titre") as string
    const file = formData.get("file")

    if (!abstractId || !titre || !(file instanceof File)) {
      return NextResponse.json(
        { message: "Champs manquants" },
        { status: 400 }
      )
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { message: "Le fichier doit être un PDF" },
        { status: 400 }
      )
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Le fichier ne doit pas dépasser 10 MB" },
        { status: 400 }
      )
    }

    /* 🔹 Vérifier le résumé */
    const { data: abstract } = await supabaseAdmin
      .from("abstracts")
      .select("id, titre, coauthors, user_id")
      .eq("id", abstractId)
      .single()

    if (!abstract) {
      return NextResponse.json(
        { message: "Résumé introuvable" },
        { status: 404 }
      )
    }

    if (user.role !== "admin" && abstract.user_id !== user.id) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 403 })
    }

    const { data: owner, error: ownerError } = await supabaseAdmin
      .from("users")
      .select("id, email, prenom, nom")
      .eq("id", abstract.user_id)
      .single()

    if (ownerError || !owner) {
      return NextResponse.json({ message: "Auteur introuvable" }, { status: 404 })
    }

    /* 🔹 Upload vers Supabase Storage */
    const buffer = Buffer.from(await file.arrayBuffer())
    const filePath = `${owner.id}/${abstractId}_${randomUUID()}.pdf`

    const { error: uploadError } = await supabaseAdmin.storage
      .from("full-papers")
      .upload(filePath, buffer, {
        contentType: "application/pdf",
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json(
        { message: "Erreur upload fichier" },
        { status: 500 }
      )
    }

    /* 🔹 Insertion en base (ON STOCKE LE PATH) */
    const { data: paper, error: insertError } = await supabaseAdmin
      .from("full_papers")
      .insert({
        user_id: owner.id,
        abstract_id: abstractId,
        titre,
        fichier_url: filePath,
        status: "en_attente",
        coauthors: abstract.coauthors ?? [],
        date_soumission: new Date().toISOString(),
        auteur: `${owner.prenom} ${owner.nom}`,
      })
      .select()
      .single()

    if (insertError) {
      await supabaseAdmin.storage.from("full-papers").remove([filePath])
      return NextResponse.json(
        { message: "Erreur enregistrement article" },
        { status: 500 }
      )
    }

    // ✅ ENVOYER EMAIL CONFIRMATION
    try {
      await transporter.sendMail({
        from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
        to: owner.email,
        subject: `${tr("✅ Confirmation de réception de votre article complet", lang)} "${titre}"`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; line-height: 1.6;">
            <h1 style="color: #10b981; font-size: 24px; margin-bottom: 20px;">
              ${tr("📄 Réception confirmée", lang)}
            </h1>
            
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
              <h2 style="color: #047857; margin-top: 0;">${tr("Votre article complet a été bien reçu !", lang)}</h2>
              <p><strong>${tr("Titre de l'article :", lang)}</strong> ${titre}</p>
              <p><strong>${tr("Auteur principal :", lang)}</strong> ${owner.prenom} ${owner.nom}</p>
              <p><strong>${tr("Email :", lang)}</strong> ${owner.email}</p>
              <p><strong>${tr("Fichier :", lang)}</strong> ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} ${tr("MB)", lang)}</p>
              <p><strong>${tr("Date réception :", lang)}</strong> ${new Date().toLocaleString('fr-FR')}</p>
            </div>

            

            <p style="color: #6b7280;">
              <strong>${tr("Statut actuel :", lang)}</strong> <span style="color: #f59e0b; font-weight: bold;">${tr("En attente d'évaluation", lang)}</span>
            </p>
            <div style="background: #fef3c7; padding: 20px; border-radius: 8px; border-left: 4px solid #d97706; margin: 20px 0;">
              <h3 style="color: #92400e; margin-top: 0;">${tr("📋 Prochaines étapes", lang)}</h3>
              <ul style="color: #92400e; margin: 10px 0; padding-left: 20px;">
                <li>${tr("Evaluation par comité scientifique (1-2 semaines)", lang)}</li>
                <li>${tr("Notification par email", lang)}</li>
              </ul>
            </div>

            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">

            <p style="color: #9ca3af; font-size: 14px;">
              ${tr("Cet email confirme la réception automatique de votre article complet.", lang)}<br>
              ${tr("Merci pour votre participation au ICEM 2027 – 4ème édition du Colloque International en Économie et Gestion.", lang)}
            </p>
<div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_SITE_URL}" 
                 style="background: #3b82f6; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 6px; font-weight: 500;">
                ${tr("Accéder à mon espace", lang)}
              </a>
            </div>
            
          </div>
        `,
      })

      console.log(`📧 [FULL-PAPER] ✅ Email envoyé à ${owner.email}`)
    } catch (emailError) {
      console.error(`📧 [FULL-PAPER] ❌ Erreur email:`, (emailError as Error).message)
      // Ne bloque PAS la soumission même si email échoue
    }

    return NextResponse.json({
      message: "Article soumis avec succès ! Confirmation envoyée par email.",
      paper,
    })

  } catch (error: any) {
    console.error(error)
    return NextResponse.json(
      { message: "Erreur serveur" },
      { status: 500 }
    )
  }
  
}

/* -----------------------------------
   GET – Récupérer les articles
----------------------------------- */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    let query = supabaseAdmin
      .from("full_papers")
      .select("*")
      .order("date_soumission", { ascending: false })

    if (user.role !== "admin") {
      query = query.eq("user_id", user.id)
    }

    const { data: papers, error } = await query
    if (error) {
      throw error
    }

    const papersWithUrls = await Promise.all(
      (papers || []).map(async (paper) => {
        const signedUrl = await createSignedStorageUrl(
          "full-papers",
          paper.fichier_url,
        )
        return { ...paper, fichier_url: signedUrl }
      }),
    )

    return NextResponse.json(papersWithUrls,
      {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  }
    )

  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: "Erreur lors de la récupération des articles" }, { status: 500 })
  }
}