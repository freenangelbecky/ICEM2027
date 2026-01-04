import { NextRequest, NextResponse } from "next/server"
import PDFDocument from "pdfkit"
import { supabaseAdmin } from "@/lib/supabase-admin"
import path from "path"
import fs from "fs/promises"

const verifyUser = async (request: NextRequest) => {
  const email = request.headers.get("X-User-Email")
  if (!email) return null

  const { data } = await supabaseAdmin
    .from("users")
    .select("id, email, prenom, nom, institution, pays")
    .eq("email", email)
    .single()

  return data ?? null
}

export async function GET(request: NextRequest) {
  try {
    const user = await verifyUser(request)
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const paperId = searchParams.get("paper_id")

    if (!paperId) {
      return NextResponse.json({ message: "ID article manquant" }, { status: 400 })
    }

    const { data: paper, error } = await supabaseAdmin
      .from("full_papers")
      .select("id, titre, status, updated_at, user_id, abstract_id")
      .eq("id", paperId)
      .eq("user_id", user.id)
      .single()

    if (error || !paper) {
      return NextResponse.json({ message: "Article introuvable" }, { status: 404 })
    }

    if (paper.status !== "accepte") {
      return NextResponse.json({ message: "Article non accepté" }, { status: 403 })
    }

    // ✅ Charger TTF (avec try/catch pour sécurité)
    let fontRegularBuffer: Buffer
    let fontBoldBuffer: Buffer
    try {
      fontRegularBuffer = await fs.readFile(path.join(process.cwd(), "public/fonts/Helvetica.ttf"))
      fontBoldBuffer = await fs.readFile(path.join(process.cwd(), "public/fonts/Helvetica-Bold.ttf"))
    } catch (fontError) {
      console.warn("Fonts non trouvées, utilisation police par défaut:", fontError)
      fontRegularBuffer = Buffer.from("")
      fontBoldBuffer = Buffer.from("")
    }

    // ✅ PDFDocument AVANT chunks
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 60, right: 60 }
    })

    // ✅ registerFont APRÈS création doc
    if (fontRegularBuffer.byteLength > 0) {
      doc.registerFont("Regular", fontRegularBuffer)
      doc.registerFont("Bold", fontBoldBuffer)
    }

    // ✅ chunks APRÈS registerFont
    const chunks: Buffer[] = []
    doc.on("data", (chunk: Buffer) => chunks.push(chunk as Buffer))  // ✅ Type fixe

    // En-tête
    doc
      .fontSize(12)
      .fillColor("#1e40af")
      .font("Regular")  // ✅ Conditionnel
      .text("Colloque International en Économie et Gestion", { align: "center" })
      .fontSize(11)
      .text("3ème Édition", { align: "center" })
      .text("10-12 Avril 2026 - Djerba, Tunisie", { align: "center" })
      .moveDown(0.5)
      .fontSize(10)
      .fillColor("#6b7280")
      .text("Unité de Recherche 3E - ISG Gabès", { align: "center" })
      .moveDown(2)

    // Date
    doc
      .fontSize(10)
      .fillColor("#374151")
      .font("Regular")
      .text(`\n\n Gabès, le ${new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`, { align: "right" })
      .moveDown(2)

    // Titre lettre
    doc
      .fontSize(14)
      .fillColor("#1e40af")
      .font("Bold")
      .text("LETTRE D'INVITATION", { align: "center", underline: true })
      .moveDown(2)

    // Destinataire
    doc
      .fontSize(11)
      .fillColor("#1f2937")
      .font("Regular")
      .text(`Madame, Monsieur ${user.prenom} ${user.nom}`)
      .text(user.institution || "")
      .text(user.pays || "")
      .moveDown(1.5)

    // Objet
    doc.fontSize(11).font("Regular")
      .text("Objet : Invitation au Colloque International en Économie et Gestion", { underline: true })
      .moveDown(1)

    // Corps
    doc.fontSize(11).font("Regular")
      .text("Nous avons le plaisir de vous informer que votre article intitulé :")
      .moveDown(0.5)

    doc
      .fontSize(12)
      .font("Bold")
      .fillColor("#2563eb")
      .text(`"${paper.titre}"`, { align: "center" })
      .moveDown(0.5)

    doc
      .fontSize(11)
      .font("Regular")
      .fillColor("#1f2937")
      .text(`a été accepté par le comité scientifique du colloque le ${new Date(paper.updated_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`)
      .moveDown(1)

    doc.fontSize(11).font("Regular")
      .text("Nous vous invitons donc cordialement à participer au Colloque International en Économie et Gestion - 3ème Édition, qui se tiendra du 10 au 12 avril 2026 à Djerba, Tunisie.")
      .moveDown(1)

    doc.fontSize(11).font("Regular")
      .text("Cette manifestation scientifique réunira des chercheurs, enseignants et professionnels autour de la thématique : \"Les Nouveaux Modèles De Développement Durable A L'épreuve Des Crises : L'Intelligence Artificielle, Un Levier D'adaptation Et De Transition\".")
      .moveDown(1)

    doc.fontSize(11).font("Regular")
      .text("Votre contribution enrichira les débats et les échanges scientifiques de cet événement.")
      .moveDown(1.5)

    doc.fontSize(11).font("Regular")
      .text("Nous vous prions d'agréer, Madame, Monsieur, l'expression de nos salutations distinguées.")
      .moveDown(2)

    // Signature
    doc
      .fontSize(11)
      .font("Bold")
      .text("Le Comité d'Organisation", { align: "right" })
      .fontSize(10)
      .font("Regular")
      .text("Colloque International 3E 2026", { align: "right" })
      .moveDown(3)

    // Footer
    doc
      .fontSize(9)
      .fillColor("#9ca3af")
      .font("Regular")
      .text('Unité de Recherche 3E - Institut Supérieur de Gestion de Gabès', 20, doc.page.height - 80, { align: "center" })
      .text('Email : colloque3eisgg@gmail.com | Site : www.colloque3e2026.vercel.app', 20, doc.page.height - 70, { align: "center" });

    doc.end()
    await new Promise((resolve, reject) => {
      doc.on("end", resolve)
      doc.on("error", reject)
    })

    const pdfBuffer = Buffer.concat(chunks)

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Invitation_Colloque_${user.nom}_${user.prenom}.pdf"`,
      },
    })

  } catch (error: any) {
    console.error("[Invitation Letter] Erreur:", error)
    return NextResponse.json(
      { message: "Erreur génération PDF", error: error.message },
      { status: 500 }
    )
  }
}
