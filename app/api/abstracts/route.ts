import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import nodemailer from "nodemailer"
import { supabaseAdmin } from "@/lib/supabase-admin"
import { tr, getRequestLang } from "@/lib/i18n/server"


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

function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET) as any
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  const lang = getRequestLang(request)
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const body = await request.json()
    const { titre, resume, motsCles, coAuthors } = body

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("nom, prenom, email, institution, pays")
      .eq("id", user.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    // Auteurs string
    const auteursString = `${userData.prenom} ${userData.nom} (${userData.email})` +
      (coAuthors && coAuthors.length > 0 ? 
        "; " + coAuthors.map((ca: any) => `${ca.name} (${ca.email})`).join("; ") : "")

    // ✅ INSERT RÉSUMÉ
    const { data, error } = await supabaseAdmin
      .from("abstracts")
      .insert([{
        user_id: user.userId,
        titre,
        auteurs: auteursString,
       
        email: userData.email,
        
        resume,
        mots_cles: motsCles,
        coauthors: coAuthors || [],
        status: "en_attente",
      }])
      .select()

    if (error) {
      console.error("Erreur Supabase:", error)
      return NextResponse.json({ message: "Erreur soumission: " + error.message }, { status: 400 })
    }

    const newAbstract = data[0]
    console.log(`📧 [ABSTRACT] Email confirmation pour ${userData.email} - ID: ${newAbstract.id}`)

    // ✅ ENVOYER EMAIL CONFIRMATION
    try {
      await transporter.sendMail({
        from: `"ICEM 2027" <${process.env.SMTP_USER}>`,
        to: userData.email,
        subject: `${tr("✅ Confirmation de réception de votre résumé", lang)} "${titre}"`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; line-height: 1.6;">
            <h1 style="color: #10b981; font-size: 24px; margin-bottom: 20px;">
              ${tr("📄 Réception confirmée", lang)}
            </h1>
            
            <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
              <h2 style="color: #047857; margin-top: 0;">${tr("Votre résumé a été bien reçu !", lang)}</h2>
              <p><strong>${tr("Titre :", lang)}</strong> ${titre}</p>
              <p><strong>${tr("Auteur principal :", lang)}</strong> ${userData.prenom} ${userData.nom}</p>
              <p><strong>${tr("Email :", lang)}</strong> ${userData.email}</p>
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
                <li>${tr("Si accepté → Soumission article complet", lang)}</li>
              </ul>
            </div>

            

            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">

            <p style="color: #9ca3af; font-size: 14px;">
              ${tr("Cet email confirme la réception automatique de votre soumission.", lang)}<br>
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

      console.log(`📧 [ABSTRACT] ✅ Email envoyé à ${userData.email}`)
    } catch (emailError) {
      console.error(`📧 [ABSTRACT] ❌ Erreur email:`, (emailError as Error).message)
      // Ne bloque PAS la soumission même si email échoue
    }

    return NextResponse.json({ 
      message: "Résumé soumis avec succès ! Confirmation envoyée par email.",
      abstract: newAbstract 
    }, { status: 201 })

  } catch (error: any) {
    console.error("Erreur:", error)
    return NextResponse.json({ message: "Erreur serveur: " + error.message }, { status: 500 })
  }
}

// GET reste identique
export async function GET(request: NextRequest) {
  try {
    const user = verifyToken(request)
    if (!user) {
      return NextResponse.json({ message: "Token invalide" }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", user.userId)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 })
    }

    const { data, error } = await supabaseAdmin
      .from("abstracts")
      .select("*")
      .or(`user_id.eq.${user.userId},coauthors.cs.[{"email":"${userData.email}"}]`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Erreur GET:", error)
      return NextResponse.json({ message: "Erreur récupération" }, { status: 400 })
    }

    const enrichedData = data?.map((abstract: any) => ({
      ...abstract,
      isMainAuthor: abstract.user_id === user.userId,
    })) || []

    return NextResponse.json(enrichedData)
  } catch (error) {
    console.error("Erreur GET:", error)
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 })
  }
}
