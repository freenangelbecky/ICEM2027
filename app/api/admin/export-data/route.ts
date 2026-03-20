export const dynamic = "force-dynamic"
export const runtime = "nodejs"

import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { supabaseAdmin } from "@/lib/supabase-admin"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) return null

  try {
    const decoded = jwt.verify(authHeader.substring(7), JWT_SECRET) as any
    return decoded.role === "admin" ? decoded : null
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ message: "Accès non autorisé" }, { status: 403 })
    }

    console.log("[Export] Début de l'export des données...")

    // Récupérer tous les participants (ceux qui ont un compte users = auto-inscrits)
    const { data: users, error: usersError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("role", "participant")
      .order("date_creation", { ascending: false })

    if (usersError) {
      console.error("[Export] Erreur users:", usersError)
      return NextResponse.json({ message: "Erreur récupération users" }, { status: 500 })
    }

    console.log(`[Export] ${users?.length || 0} participants auto-inscrits trouvés`)

    // Récupérer toutes les données nécessaires
    const { data: abstracts } = await supabaseAdmin.from("abstracts").select("user_id, id, titre, coauthors")
    const { data: papers } = await supabaseAdmin.from("full_papers").select("user_id, id, titre, coauthors")
    const { data: registrations } = await supabaseAdmin.from("registrations").select("*")
    const { data: payments } = await supabaseAdmin.from("payments").select("*")

    console.log("[Export] Données récupérées:", {
      abstracts: abstracts?.length,
      papers: papers?.length,
      registrations: registrations?.length,
      payments: payments?.length,
    })

    // ✅ NOUVEAU: Collecter tous les co-auteurs (qui n'ont pas de compte users)
    const allCoauthorsSet = new Set<string>()
    
    if (abstracts) {
      abstracts.forEach((a: any) => {
        if (Array.isArray(a.coauthors) && a.coauthors.length > 0) {
          a.coauthors.forEach((author: any) => {
            if (author?.email) {
              allCoauthorsSet.add(author.email.toLowerCase())
            }
          })
        }
      })
    }

    if (papers) {
      papers.forEach((p: any) => {
        if (Array.isArray(p.coauthors) && p.coauthors.length > 0) {
          p.coauthors.forEach((author: any) => {
            if (author?.email) {
              allCoauthorsSet.add(author.email.toLowerCase())
            }
          })
        }
      })
    }

    console.log(`[Export] ${allCoauthorsSet.size} co-auteurs uniques trouvés`)

    const exportData = (users || []).map((u: any) => {
      // ✅ Compter les résumés où l'utilisateur est co-auteur
      const userAbstracts = abstracts?.filter((a: any) => {
        // L'utilisateur est auteur principal
        if (a.user_id === u.id) return true
        
        // L'utilisateur est co-auteur
        if (Array.isArray(a.coauthors) && a.coauthors.length > 0) {
          return a.coauthors.some((author: any) => 
            author?.email?.toLowerCase() === u.email?.toLowerCase()
          )
        }
        return false
      }) || []

      // ✅ Compter les articles où l'utilisateur est co-auteur
      const userPapers = papers?.filter((p: any) => {
        // L'utilisateur est auteur principal
        if (p.user_id === u.id) return true
        
        // L'utilisateur est co-auteur
        if (Array.isArray(p.coauthors) && p.coauthors.length > 0) {
          return p.coauthors.some((author: any) => 
            author?.email?.toLowerCase() === u.email?.toLowerCase()
          )
        }
        return false
      }) || []

      const userRegistration = registrations?.find((r: any) => r.user_id === u.id) || null

      const userPayment = userRegistration ? payments?.find((p: any) => p.registration_id === userRegistration.id) : null

      const firstAbstract = userAbstracts[0]
      const firstPaper = userPapers[0]
      const coauthors = firstAbstract?.coauthors || firstPaper?.coauthors || []
      const firstCoauthor = Array.isArray(coauthors) && coauthors.length > 0 ? coauthors[0] : null

      // ✅ Valeurs chambre fiables depuis registrations.room_type
      const roomType = userRegistration?.room_type
      const isSingle = roomType === "single"
      const isDouble = roomType === "double"

      // ✅ Accompagnants depuis tes colonnes
      const accompAd = Number(userRegistration?.nombre_accompagnateurs_adulte || 0)
      const accompEnf = Number(userRegistration?.nombre_accompagnateurs_enf || 0)

      // ✅ Titres (concat)
      const titresResumes = userAbstracts.map((a: any) => a.titre).filter(Boolean).join(" | ")
      const titresArticles = userPapers.map((p: any) => p.titre).filter(Boolean).join(" | ")

      // ✅ NOUVEAU: Déterminer le type d'inscription
      // Un utilisateur dans la table users est AUTOMATIQUEMENT auto-inscrit
      const typeInscription = "Auto-inscrit"

      return {
        "Nom": u.nom || "",
        "Prénom": u.prenom || "",
        "Email": u.email || "",
        "Institution": u.institution || "",

        // ✅ NOUVELLE COLONNE
        "Type d'inscription": typeInscription,

        "Mail co auteur": firstCoauthor?.email || "",
        "Affiliation co auteur": firstCoauthor?.affiliation || "",

        "nbre de résumés": userAbstracts.length,
        "nbre d'articles": userPapers.length,
        "titre(s) résumé(s)": titresResumes,
        "titre(s) article(s)": titresArticles,

        "Resumé oui / non": userAbstracts.length > 0 ? "Oui" : "Non",
        "art compl oui / non": userPapers.length > 0 ? "Oui" : "Non",

        "inscri auteur oui / non": userRegistration ? "Oui" : "Non",
        "inscri co auteur oui / non": "",

        "nbr total présent": 0,

        "Chb single oui / non": isSingle ? "Oui" : "Non",
        "Chb double oui / non": isDouble ? "Oui" : "Non",

        "accomp ad": accompAd,
        "accomp enf": accompEnf,

        "nb chb": 0,

        "Pays": u.pays || "",

        "en ligne oui / non": userRegistration?.participation_en_ligne === true ? "Oui" : "Non",

        "Mod pmt": userPayment?.type_preuve || "",
        "Jusificatif envoyé oui / non": userPayment?.fichier_url ? "Oui" : "Non",

        "inscrit présent sans art oui / non": userRegistration && userPapers.length === 0 ? "Oui" : "Non",

        "Remarque": userRegistration?.remarques || "",
      }
    })

    // ✅ NOUVEAU: Ajouter les co-auteurs qui n'ont PAS de compte users
    const coauthorsNotInUsers = Array.from(allCoauthorsSet).filter(email => {
      return !users?.some(u => u.email?.toLowerCase() === email)
    })

    console.log(`[Export] ${coauthorsNotInUsers.length} co-auteurs sans compte users`)

    const coauthorData = coauthorsNotInUsers.map((email: string) => {
      // Trouver les résumés/articles où cette personne est co-auteur
      const relatedAbstracts = abstracts?.filter((a: any) => {
        if (Array.isArray(a.coauthors) && a.coauthors.length > 0) {
          return a.coauthors.some((author: any) => 
            author?.email?.toLowerCase() === email
          )
        }
        return false
      }) || []

      const relatedPapers = papers?.filter((p: any) => {
        if (Array.isArray(p.coauthors) && p.coauthors.length > 0) {
          return p.coauthors.some((author: any) => 
            author?.email?.toLowerCase() === email
          )
        }
        return false
      }) || []

      // ✅ CORRECTION: Chercher les infos du co-auteur dans TOUS les résumés/articles
      let coauthorInfo: any = null
      
      // Chercher dans tous les résumés
      for (const abstract of relatedAbstracts) {
        if (Array.isArray(abstract.coauthors)) {
          const found = abstract.coauthors.find((author: any) => 
            author?.email?.toLowerCase() === email
          )
          if (found) {
            coauthorInfo = found
            break
          }
        }
      }
      
      // Si pas trouvé, chercher dans tous les articles
      if (!coauthorInfo) {
        for (const paper of relatedPapers) {
          if (Array.isArray(paper.coauthors)) {
            const found = paper.coauthors.find((author: any) => 
              author?.email?.toLowerCase() === email
            )
            if (found) {
              coauthorInfo = found
              break
            }
          }
        }
      }

      const titresResumes = relatedAbstracts.map((a: any) => a.titre).filter(Boolean).join(" | ")
      const titresArticles = relatedPapers.map((p: any) => p.titre).filter(Boolean).join(" | ")

      // ✅ Construire le nom et prénom
      const nom = coauthorInfo?.nom || coauthorInfo?.name?.split(" ").slice(1).join(" ") || ""
      const prenom = coauthorInfo?.prenom || coauthorInfo?.name?.split(" ")[0] || ""
      const affiliation = coauthorInfo?.affiliation || ""

      console.log(`[Export] Co-auteur trouvé: ${prenom} ${nom} (${email})`, {
        nom,
        prenom,
        affiliation,
      })

      return {
        "Nom": nom,
        "Prénom": prenom,
        "Email": email,
        "Institution": affiliation,

        // ✅ NOUVELLE COLONNE
        "Type d'inscription": "Ajouté comme co-auteur",

        "Mail co auteur": "",
        "Affiliation co auteur": "",

        "nbre de résumés": relatedAbstracts.length,
        "nbre d'articles": relatedPapers.length,
        "titre(s) résumé(s)": titresResumes,
        "titre(s) article(s)": titresArticles,

        "Resumé oui / non": relatedAbstracts.length > 0 ? "Oui" : "Non",
        "art compl oui / non": relatedPapers.length > 0 ? "Oui" : "Non",

        "inscri auteur oui / non": "Non",
        "inscri co auteur oui / non": "",

        "nbr total présent": 0,

        "Chb single oui / non": "Non",
        "Chb double oui / non": "Non",

        "accomp ad": 0,
        "accomp enf": 0,

        "nb chb": 0,

        "Pays": coauthorInfo?.pays || "",

        "en ligne oui / non": "Non",

        "Mod pmt": "",
        "Jusificatif envoyé oui / non": "Non",

        "inscrit présent sans art oui / non": "Non",

        "Remarque": "",
      }
    })

    // ✅ NOUVEAU: Combiner les deux listes
    const finalData = [...exportData, ...coauthorData]

    console.log(`[Export] ${finalData.length} lignes formatées (${exportData.length} auto-inscrits + ${coauthorData.length} co-auteurs ajoutés)`)

    return NextResponse.json({
      success: true,
      participants: finalData,
      count: finalData.length,
    })
  } catch (error: any) {
    console.error("[Export] Erreur:", error)
    return NextResponse.json(
      {
        message: "Erreur serveur",
        error: error.message,
      },
      { status: 500 },
    )
  }
}