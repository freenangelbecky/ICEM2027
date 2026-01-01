import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* -----------------------------------
   Vérification utilisateur
----------------------------------- */
async function verifyUser(request: NextRequest) {
  const email = request.headers.get("X-User-Email")
  if (!email) return null

  const { data } = await supabase
    .from("users")
    .select("id, email")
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
      .select("id, coauthors")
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
        fichier_url: filePath, // 👈 PATH STORAGE
        status: "en_attente",
        coauthors: abstract.coauthors ?? [],
        date_soumission: new Date().toISOString(),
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

    return NextResponse.json({
      message: "Article soumis avec succès",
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
        fichier_url: data.publicUrl, // 👈 URL FINALE POUR LE FRONT
      }
    })

    return NextResponse.json(papersWithUrls)

  } catch (error) {
    console.error(error)
    return NextResponse.json([], { status: 500 })
  }
}
