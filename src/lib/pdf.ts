import crypto from "node:crypto";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import prisma from "@/lib/prisma";
import { formatDate, formatDateTime, toNumber } from "@/lib/utils";
import {
  CONTAINER_STATUS_META,
  CONTAINER_TYPE_META,
  INVOICE_STATUS_META,
  PARCEL_CATEGORY_META,
  PARCEL_STATUS_META,
  RECEPTION_MODE_META,
  SHIPMENT_STATUS_META,
} from "@/lib/constants";

function safePdf(text: unknown): string {
  const str = String(text ?? "");
  return str
    .replace(/[\u202F\u00A0]/g, " ")
    .replace(/→/g, "->")
    .replace(/[—–]/g, "-")
    .replace(/’/g, "'")
    .replace(/[«»“”]/g, '"')
    .replace(/³/g, "3")
    .replace(/²/g, "2")
    .replace(/€/g, "EUR")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function pdfAmount(amount: unknown, currency = "EUR"): string {
  const val = toNumber(amount, 0);
  if (currency === "MGA") {
    return `${Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} Ar`;
  }
  return `${val.toFixed(2)} ${currency}`;
}

export type DocumentKind =
  | "DECLARATION_RECEIPT"
  | "PICKUP_SLIP"
  | "RECEPTION_SLIP"
  | "PARCEL_SHEET"
  | "QUOTE"
  | "INVOICE"
  | "PAYMENT_RECEIPT"
  | "CONTAINER_MANIFEST"
  | "PACKING_LIST"
  | "SHIPMENT_REPORT";

async function createBaseDocument(params: {
  title: string;
  subtitle: string;
  reference: string;
  docType: DocumentKind;
  qrPayload?: string;
}) {
  const [settings, template] = await Promise.all([
    prisma.companySettings.findFirst(),
    prisma.documentTemplate.findUnique({ where: { type: params.docType } }),
  ]);

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(0.059, 0.169, 0.357); // #0F2B5B
  const electric = rgb(0.055, 0.647, 0.914); // #0EA5E9
  const slate = rgb(0.39, 0.45, 0.55);
  const lightBg = rgb(0.96, 0.97, 0.99);
  const dark = rgb(0.08, 0.12, 0.2);

  // Header band
  page.drawRectangle({
    x: 0,
    y: 745,
    width: 595.28,
    height: 97,
    color: navy,
  });

  page.drawRectangle({
    x: 0,
    y: 742,
    width: 595.28,
    height: 3,
    color: electric,
  });

  const companyName = safePdf(settings?.companyName || "Exportation Plateforme");
  page.drawText(companyName, {
    x: 40,
    y: 805,
    size: 16,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  const companyLine = safePdf(
    [
      settings?.address,
      settings?.postalCode,
      settings?.city,
      settings?.country,
    ]
      .filter(Boolean)
      .join(", ") || "France -> Madagascar Maritime Logistics"
  );
  page.drawText(companyLine, {
    x: 40,
    y: 787,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.82, 0.89, 0.98),
  });

  const contactLine = safePdf(
    [settings?.phone, settings?.email, settings?.registrationNumber]
      .filter(Boolean)
      .join("  |  ")
  );
  if (contactLine) {
    page.drawText(contactLine, {
      x: 40,
      y: 773,
      size: 8,
      font: fontRegular,
      color: rgb(0.75, 0.84, 0.95),
    });
  }

  // Document title on right
  page.drawText(safePdf(params.title.toUpperCase()), {
    x: 345,
    y: 805,
    size: 13,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(safePdf(`Ref: ${params.reference}`), {
    x: 345,
    y: 787,
    size: 9.5,
    font: fontBold,
    color: rgb(0.55, 0.85, 1),
  });
  page.drawText(safePdf(`Date: ${formatDateTime(new Date())}`), {
    x: 345,
    y: 772,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.85, 0.9, 0.98),
  });

  if (template?.headerText) {
    page.drawText(safePdf(template.headerText), {
      x: 40,
      y: 753,
      size: 8,
      font: fontRegular,
      color: rgb(0.85, 0.92, 1),
    });
  }

  // QR Code if provided
  if (params.qrPayload) {
    try {
      const qrDataUrl = await QRCode.toDataURL(params.qrPayload, {
        width: 140,
        margin: 1,
      });
      const base64 = qrDataUrl.split(",")[1];
      if (base64) {
        const pngBytes = Buffer.from(base64, "base64");
        const qrImage = await pdfDoc.embedPng(pngBytes);
        page.drawImage(qrImage, {
          x: 492,
          y: 655,
          width: 65,
          height: 65,
        });
      }
    } catch {
      // Ignore QR embed issue
    }
  }

  // Subtitle
  page.drawText(safePdf(params.subtitle), {
    x: 40,
    y: 710,
    size: 11,
    font: fontBold,
    color: navy,
  });

  // Footer
  const footerText = safePdf(
    template?.footerText ||
      `${companyName} - Transport maritime & groupage France -> Madagascar`
  );
  const legalText = safePdf(
    template?.legalMentions ||
      [
        settings?.registrationNumber ? `SIRET: ${settings.registrationNumber}` : null,
        settings?.vatNumber ? `TVA: ${settings.vatNumber}` : null,
        "Document genere automatiquement par Exportation Plateforme.",
      ]
        .filter(Boolean)
        .join(" | ")
  );

  page.drawLine({
    start: { x: 40, y: 58 },
    end: { x: 555, y: 58 },
    thickness: 0.5,
    color: rgb(0.85, 0.88, 0.92),
  });
  page.drawText(footerText, {
    x: 40,
    y: 42,
    size: 8,
    font: fontBold,
    color: slate,
  });
  page.drawText(legalText, {
    x: 40,
    y: 29,
    size: 7.5,
    font: fontRegular,
    color: slate,
  });

  const drawKeyValue = (
    targetPage: PDFPage,
    x: number,
    y: number,
    label: string,
    value: string
  ) => {
    targetPage.drawText(safePdf(label), {
      x,
      y,
      size: 8.5,
      font: fontBold,
      color: slate,
    });
    targetPage.drawText(safePdf(value), {
      x: x + 115,
      y,
      size: 9,
      font: fontRegular,
      color: dark,
    });
  };

  const drawSectionBox = (
    targetPage: PDFPage,
    x: number,
    y: number,
    width: number,
    height: number,
    sectionTitle: string
  ) => {
    targetPage.drawRectangle({
      x,
      y,
      width,
      height,
      color: lightBg,
      borderColor: rgb(0.86, 0.9, 0.95),
      borderWidth: 0.75,
    });
    targetPage.drawText(safePdf(sectionTitle.toUpperCase()), {
      x: x + 10,
      y: y + height - 16,
      size: 8.5,
      font: fontBold,
      color: navy,
    });
  };

  const drawElectronicSignature = (
    targetPage: PDFPage,
    opts: {
      x: number;
      y: number;
      width: number;
      height: number;
      signatoryName?: string;
      signedAt?: Date | string;
      certificationText?: string;
      extraPayload?: string;
    }
  ) => {
    const emerald = rgb(0.02, 0.59, 0.41);
    const emeraldBg = rgb(0.93, 0.99, 0.96);
    const signDateStr = formatDateTime(opts.signedAt || new Date());
    const signatory = safePdf(opts.signatoryName || `Direction Logistique - ${companyName}`);
    const sigHash = crypto
      .createHash("sha256")
      .update(
        `${companyName}|${params.docType}|${params.reference}|${signatory}|${opts.extraPayload || ""}`
      )
      .digest("hex")
      .slice(0, 20)
      .toUpperCase();
    const formattedSig = `SIG-${sigHash.slice(0, 4)}-${sigHash.slice(4, 8)}-${sigHash.slice(8, 12)}-${sigHash.slice(12, 16)}`;

    targetPage.drawRectangle({
      x: opts.x,
      y: opts.y,
      width: opts.width,
      height: opts.height,
      color: emeraldBg,
      borderColor: emerald,
      borderWidth: 1,
    });

    targetPage.drawRectangle({
      x: opts.x,
      y: opts.y + opts.height - 20,
      width: opts.width,
      height: 20,
      color: navy,
    });

    targetPage.drawText(safePdf("SIGNATURE ELECTRONIQUE CERTIFIEE"), {
      x: opts.x + 10,
      y: opts.y + opts.height - 13.5,
      size: 8,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    let cy = opts.y + opts.height - 34;
    if (opts.certificationText) {
      cy = drawWrappedText(
        targetPage,
        opts.certificationText,
        opts.x + 10,
        cy,
        opts.width - 20,
        fontRegular,
        8,
        dark
      );
      cy -= 4;
    }

    targetPage.drawText(safePdf(`Entreprise : ${companyName}`), {
      x: opts.x + 10,
      y: cy,
      size: 8,
      font: fontBold,
      color: navy,
    });
    cy -= 12;
    targetPage.drawText(safePdf(`Signataire : ${signatory}`), {
      x: opts.x + 10,
      y: cy,
      size: 8,
      font: fontRegular,
      color: dark,
    });
    cy -= 12;
    targetPage.drawText(safePdf(`Horodatage : ${signDateStr}`), {
      x: opts.x + 10,
      y: cy,
      size: 8,
      font: fontRegular,
      color: dark,
    });
    cy -= 12;
    targetPage.drawText(safePdf(`Empreinte : ${formattedSig}`), {
      x: opts.x + 10,
      y: cy,
      size: 7.5,
      font: fontBold,
      color: emerald,
    });

    // Vector signature flourish + digital stamp line near bottom of box
    const sigBaseY = opts.y + 14;
    const sx = opts.x + 14;
    targetPage.drawLine({
      start: { x: sx, y: sigBaseY + 6 },
      end: { x: sx + 22, y: sigBaseY + 18 },
      thickness: 1.4,
      color: navy,
    });
    targetPage.drawLine({
      start: { x: sx + 22, y: sigBaseY + 18 },
      end: { x: sx + 38, y: sigBaseY + 4 },
      thickness: 1.4,
      color: navy,
    });
    targetPage.drawLine({
      start: { x: sx + 38, y: sigBaseY + 4 },
      end: { x: sx + 74, y: sigBaseY + 15 },
      thickness: 1.2,
      color: electric,
    });
    targetPage.drawLine({
      start: { x: sx + 4, y: sigBaseY + 2 },
      end: { x: sx + 96, y: sigBaseY + 2 },
      thickness: 0.7,
      color: slate,
    });
    targetPage.drawText(safePdf("PRISE EN CHARGE VALIDEE"), {
      x: opts.x + opts.width - 118,
      y: sigBaseY + 5,
      size: 7,
      font: fontBold,
      color: emerald,
    });
  };

  return {
    pdfDoc,
    page,
    fontRegular,
    fontBold,
    colors: { navy, electric, slate, lightBg, dark },
    drawKeyValue,
    drawSectionBox,
    drawElectronicSignature,
    settings,
  };
}

function drawWrappedText(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: PDFFont,
  size: number,
  color = rgb(0.1, 0.15, 0.25)
) {
  const words = safePdf(text).split(/\s+/);
  let line = "";
  let currentY = y;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(testLine, size) > maxWidth && line) {
      page.drawText(line, { x, y: currentY, size, font, color });
      line = word;
      currentY -= size + 4;
    } else {
      line = testLine;
    }
  }
  if (line) {
    page.drawText(line, { x, y: currentY, size, font, color });
    currentY -= size + 4;
  }
  return currentY;
}

export async function generateParcelPdf(
  parcelId: string,
  kind: "DECLARATION_RECEIPT" | "PICKUP_SLIP" | "RECEPTION_SLIP" | "PARCEL_SHEET"
): Promise<Uint8Array> {
  const parcel = await prisma.parcel.findUnique({
    where: { id: parcelId },
    include: {
      clientProfile: { include: { user: true } },
      pickupRequest: {
        include: { assignments: { include: { agent: true }, orderBy: { createdAt: "desc" } } },
      },
      warehouseReception: {
        include: { warehouse: true, location: true, agent: true },
      },
      containerParcel: { include: { container: true } },
      statusHistory: { orderBy: { createdAt: "desc" }, take: 6 },
    },
  });

  if (!parcel) throw new Error("Colis introuvable.");

  const titles: Record<typeof kind, { title: string; subtitle: string }> = {
    DECLARATION_RECEIPT: {
      title: "Recu de Declaration",
      subtitle: `Justificatif de depot / declaration - Colis ${parcel.reference}`,
    },
    PICKUP_SLIP: {
      title: "Bon de Collecte",
      subtitle: `Ordre d'enlevement a domicile - Colis ${parcel.reference}`,
    },
    RECEPTION_SLIP: {
      title: "Attestation Prise en Charge",
      subtitle: `Bon de reception & prise en charge officielle - Colis ${parcel.reference}`,
    },
    PARCEL_SHEET: {
      title: "Fiche Colis",
      subtitle: `Fiche signaletique complete - Colis ${parcel.reference}`,
    },
  };

  const base = await createBaseDocument({
    title: titles[kind].title,
    subtitle: titles[kind].subtitle,
    reference: parcel.reference,
    docType: kind,
    qrPayload: `${parcel.reference}|${parcel.status}|${toNumber(parcel.actualWeightKg ?? parcel.weightKg).toFixed(2)}kg`,
  });

  const { page, drawKeyValue, drawSectionBox, drawElectronicSignature, fontBold, fontRegular, colors } = base;

  // Client Box
  drawSectionBox(page, 40, 585, 250, 105, "Expediteur / Client");
  const clientName = `${parcel.clientProfile.user.firstName} ${parcel.clientProfile.user.lastName}`;
  drawKeyValue(page, 50, 650, "Client:", clientName);
  drawKeyValue(page, 50, 634, "Ref. Client:", parcel.clientProfile.clientRef);
  drawKeyValue(page, 50, 618, "Email:", parcel.clientProfile.user.email);
  drawKeyValue(page, 50, 602, "Telephone:", parcel.clientProfile.user.phone || "-");

  // Parcel Box
  drawSectionBox(page, 305, 585, 250, 105, "Informations Colis");
  drawKeyValue(page, 315, 650, "Designation:", parcel.name);
  drawKeyValue(
    page,
    315,
    634,
    "Categorie:",
    PARCEL_CATEGORY_META[parcel.category] || parcel.category
  );
  drawKeyValue(page, 315, 618, "Quantite:", String(parcel.quantity));
  drawKeyValue(
    page,
    315,
    602,
    "Statut:",
    PARCEL_STATUS_META[parcel.status]?.label || parcel.status
  );

  // Dimensions Box
  drawSectionBox(page, 40, 455, 515, 115, "Dimensions et Poids");
  drawKeyValue(
    page,
    50,
    532,
    "Mode reception:",
    RECEPTION_MODE_META[parcel.receptionMode].label
  );
  drawKeyValue(
    page,
    50,
    514,
    "Dim. declarees:",
    `${toNumber(parcel.lengthCm)} x ${toNumber(parcel.widthCm)} x ${toNumber(
      parcel.heightCm
    )} cm`
  );
  drawKeyValue(
    page,
    50,
    496,
    "Poids / Vol. decl.:",
    `${toNumber(parcel.weightKg).toFixed(2)} kg  |  ${toNumber(
      parcel.volumeM3
    ).toFixed(4)} m3`
  );
  drawKeyValue(
    page,
    50,
    478,
    "Valeur declaree:",
    parcel.declaredValue
      ? pdfAmount(parcel.declaredValue, parcel.declaredCurrency)
      : "-"
  );

  if (parcel.warehouseReception) {
    drawKeyValue(
      page,
      305,
      532,
      "Entrepot:",
      parcel.warehouseReception.warehouse.name
    );
    drawKeyValue(
      page,
      305,
      514,
      "Dim. mesurees:",
      `${toNumber(parcel.actualLengthCm)} x ${toNumber(
        parcel.actualWidthCm
      )} x ${toNumber(parcel.actualHeightCm)} cm`
    );
    drawKeyValue(
      page,
      305,
      496,
      "Poids / Vol. reel:",
      `${toNumber(parcel.actualWeightKg).toFixed(2)} kg  |  ${toNumber(
        parcel.actualVolumeM3
      ).toFixed(4)} m3`
    );
    drawKeyValue(
      page,
      305,
      478,
      "Emplacement:",
      parcel.warehouseReception.location?.code || "Zone reception"
    );
  } else if (parcel.pickupRequest) {
    drawKeyValue(page, 305, 532, "Collecte:", parcel.pickupRequest.city);
    drawKeyValue(page, 305, 514, "Adresse:", parcel.pickupRequest.address);
    drawKeyValue(
      page,
      305,
      496,
      "Contact:",
      `${parcel.pickupRequest.contactName} (${parcel.pickupRequest.contactPhone})`
    );
    drawKeyValue(
      page,
      305,
      478,
      "Date souhaitee:",
      formatDate(parcel.pickupRequest.preferredDate)
    );
  }

  // Description & Container
  drawSectionBox(page, 40, 325, 515, 115, "Description & Affectation Logistique");
  let nextY = drawWrappedText(
    page,
    `Contenu: ${parcel.description || "Non precise"}. ${parcel.comment || ""}`,
    50,
    402,
    490,
    fontRegular,
    9,
    colors.dark
  );

  if (parcel.containerParcel) {
    page.drawText(
      safePdf(
        `Conteneur affecte: ${parcel.containerParcel.container.containerNumber} (${
          CONTAINER_TYPE_META[parcel.containerParcel.container.type]?.label ||
          parcel.containerParcel.container.type
        })`
      ),
      {
        x: 50,
        y: Math.min(nextY - 6, 355),
        size: 9.5,
        font: fontBold,
        color: colors.navy,
      }
    );
  }

  // History (Left column)
  drawSectionBox(page, 40, 72, 255, 238, "Historique recent des operations");
  let histY = 278;
  for (const h of parcel.statusHistory) {
    if (histY < 90) break;
    page.drawText(
      safePdf(
        `${formatDateTime(h.createdAt)} - ${PARCEL_STATUS_META[h.status]?.label || h.status}`
      ),
      { x: 50, y: histY, size: 7.5, font: fontBold, color: colors.dark }
    );
    if (h.comment) {
      histY = drawWrappedText(
        page,
        h.comment,
        55,
        histY - 11,
        230,
        fontRegular,
        7.2,
        colors.slate
      );
      histY -= 6;
    } else {
      histY -= 15;
    }
  }

  // Electronic Company Signature & Custody Confirmation (Right column)
  const receptionAgent = parcel.warehouseReception?.agent
    ? `${parcel.warehouseReception.agent.firstName} ${parcel.warehouseReception.agent.lastName}`
    : undefined;
  const custodyNotice = parcel.warehouseReception
    ? `L'entreprise atteste avoir physiquement receptionne, controle et pris en charge ce colis (${toNumber(
        parcel.actualWeightKg ?? parcel.weightKg
      ).toFixed(2)} kg / ${toNumber(
        parcel.actualVolumeM3 ?? parcel.volumeM3
      ).toFixed(4)} m3) en entrepot.`
    : `Document officiel emis pour le suivi et la prise en charge logistique du colis ${parcel.reference}.`;

  drawElectronicSignature(page, {
    x: 305,
    y: 72,
    width: 250,
    height: 238,
    signatoryName: receptionAgent
      ? `${receptionAgent} (Agent reception)`
      : undefined,
    signedAt: parcel.warehouseReception?.receivedAt || parcel.updatedAt,
    certificationText: custodyNotice,
    extraPayload: `${parcel.id}|${parcel.clientProfile.clientRef}|${toNumber(
      parcel.actualWeightKg ?? parcel.weightKg
    )}`,
  });

  return base.pdfDoc.save();
}

export async function generateInvoiceOrQuotePdf(
  id: string,
  kind: "INVOICE" | "QUOTE" | "PAYMENT_RECEIPT"
): Promise<Uint8Array> {
  if (kind === "QUOTE") {
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        clientProfile: { include: { user: true } },
        items: { include: { parcel: true } },
      },
    });
    if (!quote) throw new Error("Devis introuvable.");

    const base = await createBaseDocument({
      title: "Devis Logistique",
      subtitle: `Estimation tarifaire ${quote.quoteNumber}`,
      reference: quote.quoteNumber,
      docType: "QUOTE",
      qrPayload: quote.quoteNumber,
    });

    const { page, drawKeyValue, drawSectionBox, fontBold, fontRegular, colors } = base;
    drawSectionBox(page, 40, 585, 515, 100, "Client & Validite");
    drawKeyValue(
      page,
      50,
      648,
      "Client:",
      `${quote.clientProfile.user.firstName} ${quote.clientProfile.user.lastName}`
    );
    drawKeyValue(page, 50, 630, "Email:", quote.clientProfile.user.email);
    drawKeyValue(
      page,
      50,
      612,
      "Valable jusqu'au:",
      formatDate(quote.validUntil)
    );
    drawKeyValue(
      page,
      320,
      648,
      "Statut:",
      quote.isAccepted ? "Accepte" : "En attente"
    );

    let y = 550;
    page.drawText("DESIGNATION", { x: 45, y, size: 8.5, font: fontBold, color: colors.navy });
    page.drawText("QTE", { x: 350, y, size: 8.5, font: fontBold, color: colors.navy });
    page.drawText("P.U.", { x: 400, y, size: 8.5, font: fontBold, color: colors.navy });
    page.drawText("TOTAL", { x: 480, y, size: 8.5, font: fontBold, color: colors.navy });
    y -= 16;

    for (const item of quote.items) {
      page.drawText(safePdf(item.description), {
        x: 45,
        y,
        size: 9,
        font: fontRegular,
        color: colors.dark,
      });
      page.drawText(String(item.quantity), {
        x: 350,
        y,
        size: 9,
        font: fontRegular,
        color: colors.dark,
      });
      page.drawText(pdfAmount(item.unitPrice, quote.currency), {
        x: 400,
        y,
        size: 9,
        font: fontRegular,
        color: colors.dark,
      });
      page.drawText(pdfAmount(item.total, quote.currency), {
        x: 480,
        y,
        size: 9,
        font: fontBold,
        color: colors.dark,
      });
      y -= 20;
    }

    drawSectionBox(page, 315, 220, 240, 100, "Recapitulatif");
    drawKeyValue(page, 325, 282, "Sous-total:", pdfAmount(quote.subtotal, quote.currency));
    drawKeyValue(page, 325, 264, "Remise:", pdfAmount(quote.discount, quote.currency));
    drawKeyValue(page, 325, 246, "TVA:", pdfAmount(quote.taxAmount, quote.currency));
    page.drawText(safePdf(`TOTAL: ${pdfAmount(quote.total, quote.currency)}`), {
      x: 325,
      y: 228,
      size: 11,
      font: fontBold,
      color: colors.navy,
    });

    base.drawElectronicSignature(page, {
      x: 40,
      y: 72,
      width: 260,
      height: 120,
      signedAt: quote.createdAt,
      certificationText: `Devis certifie par l'entreprise pour ${quote.clientProfile.user.firstName} ${quote.clientProfile.user.lastName}.`,
      extraPayload: `${quote.quoteNumber}|${toNumber(quote.total)}`,
    });

    return base.pdfDoc.save();
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      clientProfile: { include: { user: true } },
      items: { include: { parcel: true } },
      payments: { orderBy: { paidAt: "desc" } },
    },
  });
  if (!invoice) throw new Error("Facture introuvable.");

  const base = await createBaseDocument({
    title: kind === "PAYMENT_RECEIPT" ? "Justificatif Paiement" : "Facture",
    subtitle: `${
      kind === "PAYMENT_RECEIPT" ? "Recu de paiement" : "Facture client"
    } - ${invoice.invoiceNumber}`,
    reference: invoice.invoiceNumber,
    docType: kind,
    qrPayload: invoice.invoiceNumber,
  });

  const { page, drawKeyValue, drawSectionBox, fontBold, fontRegular, colors } = base;
  drawSectionBox(page, 40, 585, 515, 100, "Facturation Client");
  drawKeyValue(
    page,
    50,
    648,
    "Client:",
    `${invoice.clientProfile.user.firstName} ${invoice.clientProfile.user.lastName}`
  );
  drawKeyValue(page, 50, 630, "Ref. Client:", invoice.clientProfile.clientRef);
  drawKeyValue(page, 50, 612, "Adresse:", invoice.clientProfile.address || "-");
  drawKeyValue(
    page,
    315,
    648,
    "Statut:",
    INVOICE_STATUS_META[invoice.status].label
  );
  drawKeyValue(page, 315, 630, "Echeance:", formatDate(invoice.dueDate));
  drawKeyValue(page, 315, 612, "Payee le:", formatDate(invoice.paidAt));

  let y = 548;
  page.drawText("DESIGNATION", { x: 45, y, size: 8.5, font: fontBold, color: colors.navy });
  page.drawText("QTE", { x: 350, y, size: 8.5, font: fontBold, color: colors.navy });
  page.drawText("P.U.", { x: 400, y, size: 8.5, font: fontBold, color: colors.navy });
  page.drawText("TOTAL", { x: 480, y, size: 8.5, font: fontBold, color: colors.navy });
  y -= 18;

  for (const item of invoice.items) {
    page.drawText(safePdf(item.description), {
      x: 45,
      y,
      size: 9,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(String(item.quantity), {
      x: 350,
      y,
      size: 9,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(pdfAmount(item.unitPrice, invoice.currency), {
      x: 400,
      y,
      size: 9,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(pdfAmount(item.total, invoice.currency), {
      x: 480,
      y,
      size: 9,
      font: fontBold,
      color: colors.dark,
    });
    y -= 20;
  }

  const paidTotal = invoice.payments.reduce((s, p) => s + toNumber(p.amount), 0);
  drawSectionBox(page, 305, 200, 250, 120, "Synthese Financiere");
  drawKeyValue(page, 315, 282, "Sous-total:", pdfAmount(invoice.subtotal, invoice.currency));
  drawKeyValue(page, 315, 264, "Remise:", pdfAmount(invoice.discount, invoice.currency));
  drawKeyValue(page, 315, 246, "TVA:", pdfAmount(invoice.taxAmount, invoice.currency));
  drawKeyValue(page, 315, 228, "Deja regle:", pdfAmount(paidTotal, invoice.currency));
  page.drawText(safePdf(`NET A PAYER: ${pdfAmount(invoice.total, invoice.currency)}`), {
    x: 315,
    y: 208,
    size: 10.5,
    font: fontBold,
    color: colors.navy,
  });

  if (invoice.payments.length > 0) {
    drawSectionBox(page, 40, 95, 250, 110, "Paiements enregistres");
    let py = 172;
    for (const pay of invoice.payments.slice(0, 4)) {
      page.drawText(
        safePdf(`${formatDate(pay.paidAt)} - ${pdfAmount(pay.amount, pay.currency)} (${pay.method || "Virement"})`),
        { x: 50, y: py, size: 8, font: fontRegular, color: colors.dark }
      );
      py -= 16;
    }
  }

  base.drawElectronicSignature(page, {
    x: 305,
    y: 72,
    width: 250,
    height: 118,
    signedAt: invoice.paidAt || invoice.createdAt,
    certificationText:
      kind === "PAYMENT_RECEIPT"
        ? `Reglement atteste et enregistre par l'entreprise.`
        : `Facture emise et certifiee conformement par l'entreprise.`,
    extraPayload: `${invoice.invoiceNumber}|${toNumber(invoice.total)}`,
  });

  return base.pdfDoc.save();
}

export async function generateContainerOrShipmentPdf(
  id: string,
  kind: "CONTAINER_MANIFEST" | "PACKING_LIST" | "SHIPMENT_REPORT"
): Promise<Uint8Array> {
  const container =
    kind === "SHIPMENT_REPORT"
      ? (
          await prisma.shipment.findUnique({
            where: { id },
            include: {
              container: {
                include: {
                  parcels: {
                    include: {
                      parcel: {
                        include: { clientProfile: { include: { user: true } } },
                      },
                    },
                  },
                },
              },
              timeline: { orderBy: { createdAt: "desc" } },
            },
          })
        )?.container
      : await prisma.container.findUnique({
          where: { id },
          include: {
            shipment: true,
            parcels: {
              include: {
                parcel: {
                  include: { clientProfile: { include: { user: true } } },
                },
              },
            },
          },
        });

  if (!container) throw new Error("Conteneur ou expédition introuvable.");

  const shipment =
    kind === "SHIPMENT_REPORT"
      ? await prisma.shipment.findUnique({
          where: { id },
          include: { timeline: { orderBy: { createdAt: "desc" } } },
        })
      : await prisma.shipment.findUnique({
          where: { containerId: container.id },
          include: { timeline: { orderBy: { createdAt: "desc" } } },
        });

  const titles: Record<typeof kind, string> = {
    CONTAINER_MANIFEST: "Manifeste Conteneur",
    PACKING_LIST: "Liste de Colisage",
    SHIPMENT_REPORT: "Rapport d'Expedition",
  };

  const base = await createBaseDocument({
    title: titles[kind],
    subtitle: `${titles[kind]} - Conteneur ${container.containerNumber}`,
    reference: shipment?.reference || container.containerNumber,
    docType: kind,
    qrPayload: container.containerNumber,
  });

  const { page, drawKeyValue, drawSectionBox, fontBold, fontRegular, colors } = base;

  drawSectionBox(page, 40, 565, 515, 125, "Details Conteneur & Expedition");
  drawKeyValue(page, 50, 650, "N° Conteneur:", container.containerNumber);
  drawKeyValue(page, 50, 634, "Format:", CONTAINER_TYPE_META[container.type].label);
  drawKeyValue(
    page,
    50,
    618,
    "Volume charge:",
    `${toNumber(container.usedVolumeM3).toFixed(3)} / ${toNumber(
      container.capacityM3
    ).toFixed(2)} m3`
  );
  drawKeyValue(
    page,
    50,
    602,
    "Poids total:",
    `${toNumber(container.usedWeightKg).toFixed(1)} / ${toNumber(
      container.maxWeightKg
    ).toFixed(0)} kg`
  );
  drawKeyValue(
    page,
    50,
    586,
    "Statut conteneur:",
    CONTAINER_STATUS_META[container.status].label
  );

  drawKeyValue(
    page,
    315,
    650,
    "Port depart:",
    shipment?.departurePort || container.departurePort || "Le Havre"
  );
  drawKeyValue(
    page,
    315,
    634,
    "Port arrivee:",
    shipment?.arrivalPort || container.arrivalPort || "Toamasina"
  );
  drawKeyValue(
    page,
    315,
    618,
    "Compagnie:",
    shipment?.shippingCompany || container.shippingCompany || "-"
  );
  drawKeyValue(
    page,
    315,
    602,
    "Connaissement B/L:",
    shipment?.billOfLading || container.bookingReference || "-"
  );
  drawKeyValue(
    page,
    315,
    586,
    "Statut expedition:",
    shipment ? SHIPMENT_STATUS_META[shipment.status].label : "En preparation"
  );

  // Table header
  let y = 532;
  page.drawText("REF COLIS", { x: 40, y, size: 8, font: fontBold, color: colors.navy });
  page.drawText("CLIENT", { x: 140, y, size: 8, font: fontBold, color: colors.navy });
  page.drawText("DESIGNATION", { x: 265, y, size: 8, font: fontBold, color: colors.navy });
  page.drawText("POIDS", { x: 430, y, size: 8, font: fontBold, color: colors.navy });
  page.drawText("VOLUME", { x: 495, y, size: 8, font: fontBold, color: colors.navy });
  y -= 14;

  page.drawLine({
    start: { x: 40, y: y + 6 },
    end: { x: 555, y: y + 6 },
    thickness: 0.75,
    color: colors.navy,
  });

  for (const cp of container.parcels) {
    if (y < 195) break;
    const p = cp.parcel;
    const client = `${p.clientProfile.user.firstName} ${p.clientProfile.user.lastName}`;
    page.drawText(safePdf(p.reference), {
      x: 40,
      y,
      size: 8,
      font: fontBold,
      color: colors.dark,
    });
    page.drawText(safePdf(client.slice(0, 22)), {
      x: 140,
      y,
      size: 8,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(safePdf(p.name.slice(0, 28)), {
      x: 265,
      y,
      size: 8,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(`${toNumber(cp.weightKg).toFixed(1)} kg`, {
      x: 430,
      y,
      size: 8,
      font: fontRegular,
      color: colors.dark,
    });
    page.drawText(`${toNumber(cp.volumeM3).toFixed(3)} m3`, {
      x: 495,
      y,
      size: 8,
      font: fontRegular,
      color: colors.dark,
    });
    y -= 16;
  }

  base.drawElectronicSignature(page, {
    x: 305,
    y: 72,
    width: 250,
    height: 110,
    signedAt: shipment?.updatedAt || container.updatedAt,
    certificationText: `${titles[kind]} valide et certifie pour chargement maritime (${container.parcels.length} colis).`,
    extraPayload: `${container.containerNumber}|${container.parcels.length}|${toNumber(
      container.usedVolumeM3
    )}`,
  });

  return base.pdfDoc.save();
}
