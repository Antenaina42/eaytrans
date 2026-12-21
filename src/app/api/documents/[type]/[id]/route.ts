import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import {
  generateContainerOrShipmentPdf,
  generateInvoiceOrQuotePdf,
  generateParcelPdf,
} from "@/lib/pdf";

const TYPE_MAP: Record<
  string,
  | "DECLARATION_RECEIPT"
  | "PICKUP_SLIP"
  | "RECEPTION_SLIP"
  | "PARCEL_SHEET"
  | "QUOTE"
  | "INVOICE"
  | "PAYMENT_RECEIPT"
  | "CONTAINER_MANIFEST"
  | "PACKING_LIST"
  | "SHIPMENT_REPORT"
> = {
  "declaration-receipt": "DECLARATION_RECEIPT",
  declaration_receipt: "DECLARATION_RECEIPT",
  DECLARATION_RECEIPT: "DECLARATION_RECEIPT",
  "pickup-slip": "PICKUP_SLIP",
  pickup_slip: "PICKUP_SLIP",
  PICKUP_SLIP: "PICKUP_SLIP",
  "reception-slip": "RECEPTION_SLIP",
  reception_receipt: "RECEPTION_SLIP",
  "reception-receipt": "RECEPTION_SLIP",
  RECEPTION_SLIP: "RECEPTION_SLIP",
  "parcel-sheet": "PARCEL_SHEET",
  label: "PARCEL_SHEET",
  PARCEL_SHEET: "PARCEL_SHEET",
  quote: "QUOTE",
  QUOTE: "QUOTE",
  invoice: "INVOICE",
  INVOICE: "INVOICE",
  "payment-receipt": "PAYMENT_RECEIPT",
  payment_receipt: "PAYMENT_RECEIPT",
  PAYMENT_RECEIPT: "PAYMENT_RECEIPT",
  "container-manifest": "CONTAINER_MANIFEST",
  manifest: "CONTAINER_MANIFEST",
  CONTAINER_MANIFEST: "CONTAINER_MANIFEST",
  "packing-list": "PACKING_LIST",
  packing_list: "PACKING_LIST",
  PACKING_LIST: "PACKING_LIST",
  "shipment-report": "SHIPMENT_REPORT",
  shipment_report: "SHIPMENT_REPORT",
  SHIPMENT_REPORT: "SHIPMENT_REPORT",
};

export async function GET(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const { type, id } = await context.params;
  const docKind = TYPE_MAP[type];
  if (!docKind) {
    return Response.json({ error: "Type de document inconnu" }, { status: 400 });
  }

  const staff = isStaffRole(user.role);
  if (staff && !hasPermission(user.role, "documents:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  // Ownership / Authorization checks
  if (!staff) {
    if (
      docKind === "DECLARATION_RECEIPT" ||
      docKind === "PICKUP_SLIP" ||
      docKind === "RECEPTION_SLIP" ||
      docKind === "PARCEL_SHEET"
    ) {
      const parcel = await prisma.parcel.findUnique({
        where: { id },
        select: { clientProfileId: true },
      });
      if (!parcel || parcel.clientProfileId !== user.clientProfileId) {
        return Response.json({ error: "Accès refusé" }, { status: 403 });
      }
    } else if (docKind === "INVOICE" || docKind === "PAYMENT_RECEIPT") {
      const inv = await prisma.invoice.findUnique({
        where: { id },
        select: { clientProfileId: true },
      });
      if (!inv || inv.clientProfileId !== user.clientProfileId) {
        return Response.json({ error: "Accès refusé" }, { status: 403 });
      }
    } else if (docKind === "QUOTE") {
      const quote = await prisma.quote.findUnique({
        where: { id },
        select: { clientProfileId: true },
      });
      if (!quote || quote.clientProfileId !== user.clientProfileId) {
        return Response.json({ error: "Accès refusé" }, { status: 403 });
      }
    } else if (docKind === "SHIPMENT_REPORT") {
      const sh = await prisma.shipment.findUnique({
        where: { id },
        include: {
          container: {
            include: {
              parcels: { include: { parcel: { select: { clientProfileId: true } } } },
            },
          },
        },
      });
      const hasOwnParcel = sh?.container.parcels.some(
        (cp) => cp.parcel.clientProfileId === user.clientProfileId
      );
      if (!hasOwnParcel) {
        return Response.json({ error: "Accès refusé" }, { status: 403 });
      }
    } else {
      return Response.json({ error: "Document réservé à l'administration" }, { status: 403 });
    }
  }

  try {
    let bytes: Uint8Array;
    if (
      docKind === "DECLARATION_RECEIPT" ||
      docKind === "PICKUP_SLIP" ||
      docKind === "RECEPTION_SLIP" ||
      docKind === "PARCEL_SHEET"
    ) {
      bytes = await generateParcelPdf(id, docKind);
    } else if (
      docKind === "QUOTE" ||
      docKind === "INVOICE" ||
      docKind === "PAYMENT_RECEIPT"
    ) {
      bytes = await generateInvoiceOrQuotePdf(id, docKind);
    } else {
      bytes = await generateContainerOrShipmentPdf(id, docKind);
    }

    const { searchParams } = new URL(request.url);
    const asDownload = searchParams.get("download") === "1";

    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${asDownload ? "attachment" : "inline"}; filename="${docKind.toLowerCase()}-${id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur de génération du document PDF.";
    return Response.json({ error: message }, { status: 404 });
  }
}
