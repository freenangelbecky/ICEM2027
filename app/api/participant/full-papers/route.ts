import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import nodemailer from "nodemailer"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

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
async function verifyUser(request: NextRequest) {
  const email = request.headers.get("X-User-Email")
  if (!email) return null

  const { data } = await supabase
    .from("users")
    .select("id, email, prenom, nom")
    .eq("email", email)
    .single()

  return data ?? null
}

/* -----------------------------------
   POST – Soumettre un article (UPLOAD)
----------------------------------- */
export async function POST(request: NextRequest) {
  try {
    const user = await verifyUser(request)
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    const formData = await request.formData()

    const abstractId = formData.get("abstract_id") as string
    const titre = formData.get("titre") as string
    const file = formData.get("file") as File

    if (!abstractId || !titre || !file) {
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

    /* 🔹 Vérifier le résumé */
    const { data: abstract } = await supabase
      .from("abstracts")
      .select("id, titre, coauthors")
      .eq("id", abstractId)
      .single()

    if (!abstract) {
      return NextResponse.json(
        { message: "Résumé introuvable" },
        { status: 404 }
      )
    }

    /* 🔹 Upload vers Supabase Storage */
    const buffer = Buffer.from(await file.arrayBuffer())
    const filePath = `${user.id}/${abstractId}_${Date.now()}.pdf`

    const { error: uploadError } = await supabase.storage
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
    const { data: paper, error: insertError } = await supabase
      .from("full_papers")
      .insert({
        user_id: user.id,
        abstract_id: abstractId,
        titre,
        fichier_url: filePath,
        status: "en_attente",
        coauthors: abstract.coauthors ?? [],
        date_soumission: new Date().toISOString(),
        auteur: user.prenom+' '+user.nom,
      })
      .select()
      .single()

    if (insertError) {
      await supabase.storage.from("full-papers").remove([filePath])
      return NextResponse.json(
        { message: "Erreur enregistrement article" },
        { status: 500 }
      )
    }

    // ✅ ENVOYER EMAIL CONFIRMATION
    try {
      await transporter.sendMail({
        from: `"Colloque International en Économie et Gestion" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: `✅ Confirmation de réception de votre article complet "${titre}"`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; line-height: 1.6;">
            <h1 style="color: #10b981; font-size: 24px; margin-bottom: 20px;">
              📄 Réception confirmée
            </h1>
            
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
              <h2 style="color: #047857; margin-top: 0;">Votre article complet a été bien reçu !</h2>
              <p><strong>Titre de l'article :</strong> ${titre}</p>
              <p><strong>Auteur principal :</strong> ${user.prenom} ${user.nom}</p>
              <p><strong>Email :</strong> ${user.email}</p>
              <p><strong>Fichier :</strong> ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</p>
              <p><strong>Date réception :</strong> ${new Date().toLocaleString('fr-FR')}</p>
            </div>

            

            <p style="color: #6b7280;">
              <strong>Statut actuel :</strong> <span style="color: #f59e0b; font-weight: bold;">En attente d'évaluation</span>
            </p>
            <div style="background: #fef3c7; padding: 20px; border-radius: 8px; border-left: 4px solid #d97706; margin: 20px 0;">
              <h3 style="color: #92400e; margin-top: 0;">📋 Prochaines étapes</h3>
              <ul style="color: #92400e; margin: 10px 0; padding-left: 20px;">
                <li>Evaluation par comité scientifique (1-2 semaines)</li>
                <li>Notification par email</li>
              </ul>
            </div>

            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">

            <p style="color: #9ca3af; font-size: 14px;">
              Cet email confirme la réception automatique de votre article complet.<br>
              Merci pour votre participation au Colloque International en Économie et Gestion - 3ème Édition.
            </p>
<div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_SITE_URL}" 
                 style="background: #3b82f6; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 6px; font-weight: 500;">
                Accéder à mon espace
              </a>
            </div>
            
          </div>
        `,
      })

      console.log(`📧 [FULL-PAPER] ✅ Email envoyé à ${user.email}`)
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
   + GÉNÉRATION URL PUBLIQUE ICI ✅
----------------------------------- */
export async function GET(request: NextRequest) {
  try {
    const user = await verifyUser(request)
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    const { data: papers, error } = await supabase
      .from("full_papers")
      .select("*")
      .order("date_soumission", { ascending: false })

    if (error || !papers) {
      return NextResponse.json([], { status: 500 })
    }

    /* 🔹 Filtrer (auteur principal ou co-auteur) */
    const filtered = papers.filter((paper: any) =>
      paper.user_id === user.id ||
      (Array.isArray(paper.coauthors) &&
        paper.coauthors.some((c: any) => c.email === user.email))
    )

    /* 🔹 ICI ON TRANSFORME LE PATH → URL PUBLIQUE */
    const papersWithUrls = filtered.map((paper: any) => {
      const { data } = supabase.storage
        .from("full-papers")
        .getPublicUrl(paper.fichier_url)

      return {
        ...paper,
        fichier_url: data.publicUrl,
      }
    })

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
    return NextResponse.json([], { status: 500 })
  }
}