import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { invoiceCreateSchema } from "@/lib/validations/finance";
import { generateReference, serializePrisma } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function POST(request: Request) {
  const { user, error } = await requireStaffPermission("finances:write");
  if (error) return error;

  const body = await request.json();
  const isQuote = body.kind === "QUOTE";

  const parsed = invoiceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données invalides" },
      { status: 400 }
    );
  }

  const client = await prisma.clientProfile.findUnique({
    where: { id: parsed.data.clientProfileId },
    select: { id: true, userId: true },
  });
  if (!client) {
    return Response.json({ error: "Client introuvable" }, { status: 404 });
  }

  const settings = await prisma.companySettings.findFirst();
  const computedItems = parsed.data.items.map((item) => ({
    parcelId: item.parcelId || null,
    description: item.description.trim(),
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: Number((item.quantity * item.unitPrice).toFixed(2)),
  }));

  const subtotal = Number(
    computedItems.reduce((sum, i) => sum + i.total, 0).toFixed(2)
  );
  const discount = Number(parsed.data.discount.toFixed(2));
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Number(((taxable * parsed.data.taxRate) / 100).toFixed(2));
  const total = Number((taxable + taxAmount).toFixed(2));

  if (isQuote) {
    const quoteNumber = generateReference(settings?.quotePrefix || "DEV");
    const quote = await prisma.quote.create({
      data: {
        quoteNumber,
        clientProfileId: client.id,
        subtotal,
        taxRate: parsed.data.taxRate,
        taxAmount,
        discount,
        total,
        currency: parsed.data.currency,
        validUntil: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        notes: parsed.data.notes || null,
        items: { create: computedItems },
      },
      include: { items: true },
    });

    await createNotification({
      userId: client.userId,
      type: "PAYMENT",
      title: `Nouveau devis ${quoteNumber}`,
      message: `Un devis de ${total.toFixed(2)} ${parsed.data.currency} est disponible dans vos documents.`,
      link: "/client/documents",
    });

    return Response.json(serializePrisma(quote), { status: 201 });
  }

  const invoiceNumber = generateReference(settings?.invoicePrefix || "FAC");
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      clientProfileId: client.id,
      subtotal,
      taxRate: parsed.data.taxRate,
      taxAmount,
      discount,
      total,
      currency: parsed.data.currency,
      status: parsed.data.status,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      notes: parsed.data.notes || null,
      items: { create: computedItems },
    },
    include: { items: true },
  });

  await createNotification({
    userId: client.userId,
    type: "PAYMENT",
    title: `Nouvelle facture ${invoiceNumber}`,
    message: `Une facture d'un montant de ${total.toFixed(2)} ${parsed.data.currency} a été émise.`,
    link: "/client/documents",
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CREATE_INVOICE",
    entity: "Invoice",
    entityId: invoice.id,
    details: { invoiceNumber, total, currency: parsed.data.currency },
    ...meta,
  });

  return Response.json(serializePrisma(invoice), { status: 201 });
}
