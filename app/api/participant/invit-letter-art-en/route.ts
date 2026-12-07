export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getRequestUser } from "@/lib/auth";
import path from "path";
import fs from "fs/promises";
import { IMAGES_BASE64 } from "@/lib/images-base64";


const verifyUser = async (request: NextRequest) => {
  const tokenUser = getRequestUser(request);
  if (!tokenUser) return null;

  const { data } = await supabaseAdmin
    .from("users")
    .select("id, email, prenom, nom, institution, pays")
    .eq("id", tokenUser.userId)
    .single();

  return data ?? null;
};

export async function GET(request: NextRequest) {
  try {
    const user = await verifyUser(request);
    if (!user) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const paperId = searchParams.get("paper_id");

    if (!paperId) {
      return NextResponse.json(
        { message: "ID article manquant" },
        { status: 400 }
      );
    }

    const { data: paper, error } = await supabaseAdmin
      .from("full_papers")
      .select("id, titre, status, updated_at, user_id, abstract_id, coauthors, auteur")
      .eq("id", paperId)
      .single();

    if (error || !paper) {
      return NextResponse.json(
        { message: "Article introuvable" },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur est l'auteur principal OU dans la liste des coauthors
    const isMainAuthor = paper.user_id === user.id;
    
    let isCoauthor = false;
    const coauthorsList = paper.coauthors || [];
    
    if (Array.isArray(coauthorsList) && coauthorsList.length > 0) {
      // Comparer par email (sensible à la casse)
      isCoauthor = coauthorsList.some((author: any) => 
        author?.email?.toLowerCase() === user.email?.toLowerCase()
      );
    }

    if (!isMainAuthor && !isCoauthor) {
      return NextResponse.json(
        { message: "Non autorisé" },
        { status: 403 }
      );
    }

    if (paper.status !== "accepte") {
      return NextResponse.json(
        { message: "Article non accepté" },
        { status: 403 }
      );
    }

    // ✅ CORRECTION : Récupérer les données de l'auteur principal de l'article
    const { data: mainAuthor, error: authorError } = await supabaseAdmin
      .from("users")
      .select("id, prenom, nom")
      .eq("id", paper.user_id)
      .single();

    if (authorError || !mainAuthor) {
      return NextResponse.json(
        { message: "Auteur principal introuvable" },
        { status: 404 }
      );
    }

    // Charger les polices TTF
    let fontRegularBuffer: Buffer;
    let fontBoldBuffer: Buffer;
    try {
      fontRegularBuffer = await fs.readFile(
        path.join(process.cwd(), "public/fonts/Helvetica.ttf")
      );
      fontBoldBuffer = await fs.readFile(
        path.join(process.cwd(), "public/fonts/Helvetica-Bold.ttf")
      );
    } catch (fontError) {
      console.warn(
        "Fonts non trouvées, utilisation police par défaut:",
        fontError
      );
      fontRegularBuffer = Buffer.from("");
      fontBoldBuffer = Buffer.from("");
    }

    // Créer le document PDF
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      info: {
        Title: `Acceptance letter`,
        Author: "International 3E",
        Subject: `Acceptance for abstract: ${paper.titre}`,
        Creator: "Colloque 3E - ISG Gabès",
      },
    });

    // Enregistrer les polices
    if (fontRegularBuffer.byteLength > 0) {
      doc.registerFont("Regular", fontRegularBuffer);
      doc.registerFont("Bold", fontBoldBuffer);
    }

    // Capturer les chunks
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));

    // Calculer la largeur du texte pour la justification
    const textWidth =
      doc.page.width - doc.page.margins.left - doc.page.margins.right;

    // Fonction helper pour le texte justifié
    const justifiedText = (options = {}) => ({
      align: "justify" as const,
      lineGap: 4,
      width: textWidth,
      wordSpacing: 0, // Ajustez si nécessaire (0 = par défaut)
      characterSpacing: 0,
      ...options,
    });

    // En-tête avec logos
    try {
      // Convertir base64 en Buffer
      const logoUnivBuffer = Buffer.from(
        IMAGES_BASE64.logoUniv.split(",")[1],
        "base64"
      );
      const logoIsgBuffer = Buffer.from(
        IMAGES_BASE64.logoIsg.split(",")[1],
        "base64"
      );
      const logo3eBuffer = Buffer.from(
        IMAGES_BASE64.logo3e.split(",")[1],
        "base64"
      );

      doc.image(logoUnivBuffer, 150, doc.y, { height: 50, width: 50 });
      doc.image(logoIsgBuffer, 250, doc.y, { height: 50, width: 80 });
      doc.image(logo3eBuffer, 375, doc.y, { height: 50, width: 50 });
      doc.moveDown(6);
    } catch (imgError) {
      console.warn("[Invitation] Erreur images:", imgError);
      doc.moveDown(6);
    }



    // Titre du colloque
    doc
      .fontSize(12)
      .fillColor("#1e40af")
      .font("Bold")
      .text("Third International Conference in Economics and Management", {
        align: "center",
      })
      .fontSize(11)
      .text("April 10-11-12, 2026 - Djerba, Tunisia", { align: "center" })
      .moveDown(0.5)
      .fontSize(10)
      .fillColor("#6b7280")
      .moveDown(3);

    // Date
    doc
      .fontSize(10)
      .fillColor("#374151")
      .font("Regular")
      .text(
        `Gabes, ${new Date().toLocaleDateString("en-EN", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}`,
        { align: "right" }
      )
      .moveDown(2);

    // Titre de la lettre
    //doc
    //  .fontSize(14)
    //  .fillColor("#1e40af")
    // .font("Bold")
    // .text("LETTRE D'ACCEPTATION", { align: "center", underline: true })
    // .moveDown(4)

    // ✅ CORRECTION : Utiliser mainAuthor au lieu de user pour l'auteur principal
    // Destinataire - Inclure l'auteur principal ET les co-auteurs (NOMS EN MAJUSCULES)
    let recipientText = `Ms/Mr. ${mainAuthor.prenom} ${mainAuthor.nom.toUpperCase()}`;
    
    if (Array.isArray(paper.coauthors) && paper.coauthors.length > 0) {
      const coauthorNames = paper.coauthors
        .map((author: any) => {
          const name = author?.name || author?.email || "";
          return name ? name.toUpperCase() : "";
        })
        .filter((name: string) => name !== "")
        .join(", ");
      
      if (coauthorNames) {
        recipientText += `, ${coauthorNames}`;
      }
    }

    doc
      .fontSize(11)
      .fillColor("#1f2937")
      .font("Bold")
      .text(`${recipientText},`)
      .moveDown(1.5);

    // Corps de la lettre - Paragraphe 1
    doc
      .fontSize(11)
      .font("Regular")
      .fillColor("#1f2937")
      .text(
        "We would like to thank you for your interest in the International Conference ",
        justifiedText({ continued: true })
      )
      .font("Bold")
      .text(
        "\"New Models of Sustainable Development in Facing Crises: Artificial Intelligence as a Lever for Adaptation and Transition\"",
        { continued: true }
      )
      .font("Regular")
      .text(" which will take place on ", justifiedText({ continued: true }))
      .font("Bold")
      .text("April 10, 11 and 12, 2026, in Djerba, Tunisia.")
      .moveDown(0.5);

    
    // Corps de la lettre - Paragraphe 2
    const hasCoauthors = Array.isArray(paper.coauthors) && paper.coauthors.length > 0;
    doc
      .fontSize(11)
      .font("Regular")
      .text(
        hasCoauthors
          ? "We are pleased to inform you that your joint paper titled "
          : "We are pleased to inform you that your paper titled ",
        justifiedText({ continued: true })
      )
      .font("Bold")
      .text(`"${paper.titre}" `, { continued: true })
      .font("Regular")
      .text(" has been evaluated and accepted by the scientific committee of the conference.")
      .moveDown(0.5)
      .text(
        "In order to confirm your participation and proceed with your registration, we kindly ask you to make the payment of the registration fees.",
      { lineGap: 4 })
      .moveDown(0.5)
      .text(
        "Detailed information regarding the fees is provided in the table below:"
      )
      .moveDown(0.5);
    try {
      const feesBuffer = Buffer.from(
        IMAGES_BASE64.fees_en.split(",")[1],
        "base64"
      );
      doc
        .image(feesBuffer, 100, doc.y, {
          height: 95,
          width: 350,
          align: "center",
        })
        .moveDown(10);
    } catch (imgError) {
      console.warn("Image non trouvée:", imgError);
    }
    doc
      .fontSize(11)
      .font("Bold")
      .text("Useful information:")
      .font("Regular")
      .text(
        "   •	Purchase order in the name of the Gabes Action Association. Creation visa number: 1308634/s\n   •	By bank transfer to the account:",
      { lineGap: 4 })
      .moveDown(0.5);
    try {
      const ribBuffer = Buffer.from(IMAGES_BASE64.ribb.split(",")[1], "base64");
      doc
        .image(ribBuffer, 150, doc.y, {
          height: 70,
          width: 280,
          align: "center",
        })
        .moveDown(7);
    } catch (imgError) {
      console.warn("Image non trouvée:", imgError);
    }
    doc
      .fontSize(11)
      .font("Regular")
      .text(
        "We are available for any additional information you may need, and we look forward to having you with us.",
        justifiedText({})
      )
      .moveDown(0.5);

   
    // Signature
  /*  doc
      .fontSize(11)
      .font("Bold")
      .text("Signature", 350)
      .moveDown(0.5) */
      
    try {
      const cachetBuffer = Buffer.from(
        IMAGES_BASE64.cachet1.split(",")[1],
        "base64"
      );
      doc.image(cachetBuffer, 300, doc.page.height - 170, {
        height: 100,
        width: 150,
      });
    } catch (imgError) {
      console.warn("Images non trouvées:", imgError);
    }
    /*
    doc
      .fontSize(9)
      .font("Bold")
      .text(
        "          Pr. Malek El Weriemmi\n     Président du Colloque 3E 2006\nPrésident de l'Unité de Recherche (3E)",
        300
      )
      .moveDown(3)
*/
    // Footer
    doc
      .fontSize(9)
      .fillColor("#9ca3af")
      .font("Regular")
      .text(
        "Unité de Recherche 3E - Institut Supérieur de Gestion de Gabès",
        20,
        doc.page.height - 60,
        { align: "center", width: doc.page.width - 40 }
      )
      .text(
        "Email : 3e.colloque2025@gmail.com | Site : https://colloque3e2026.vercel.app",
        20,
        doc.page.height - 50,
        { align: "center", width: doc.page.width - 40 }
      );

    // Finaliser le document
    doc.end();

    await new Promise((resolve, reject) => {
      doc.on("end", resolve);
      doc.on("error", reject);
    });

    const pdfBuffer = Buffer.concat(chunks);

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Acceptance_Letter_${mainAuthor.nom}_${mainAuthor.prenom}.pdf"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error: any) {
    console.error("[Invitation Letter] Erreur complète:", error);
    console.error("[Invitation Letter] Stack:", error.stack);
    return NextResponse.json(
      {
        message: "Erreur génération PDF",
        error: error.message,
        details: error.toString(),
      },
      { status: 500 }
    );
  }
}