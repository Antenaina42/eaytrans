import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { paymentCreateSchema } from "@/lib/validations/finance";
import { serializePrisma, toNumber } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function POST(request: Request) {
  const { user, error } = await requireStaffPermission("finances:write");
  if (error) return error;

  const body = await request.json();
  const parsed = paymentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Paiement invalide" },
      { status: 400 }
    );
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: parsed.data.invoiceId },
    include: {
      payments: true,
      clientProfile: { select: { id: true, userId: true } },
    },
  });
  if (!invoice) {
    return Response.json({ error: "Facture introuvable" }, { status: 404 });
  }

  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        invoiceId: invoice.id,
        clientProfileId: invoice.clientProfileId,
        amount: parsed.data.amount,
        currency: parsed.data.currency,
        method: parsed.data.method,
        reference: parsed.data.reference || null,
        notes: parsed.data.notes || null,
      },
    });

    const totalPaid =
      invoice.payments.reduce((s, p) => s + toNumber(p.amount), 0) +
      parsed.data.amount;
    const invoiceTotal = toNumber(invoice.total);
    const nextStatus =
      totalPaid >= invoiceTotal - 0.01 ? "PAID" : "PARTIALLY_PAID";

    await tx.invoice.update({
      where: { id: invoice.id },
      data: {
        status: nextStatus,
        ...(nextStatus === "PAID" ? { paidAt: new Date() } : {}),
      },
    });

    return { payment, nextStatus };
  });

  await createNotification({
    userId: invoice.clientProfile.userId,
    type: "PAYMENT",
    title: `Paiement reçu pour ${invoice.invoiceNumber}`,
    message: `Votre règlement de ${parsed.data.amount.toFixed(2)} ${parsed.data.currency} (${parsed.data.method}) a été validé.`,
    link: "/client/documents",
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "RECORD_PAYMENT",
    entity: "Payment",
    entityId: result.payment.id,
    details: { invoiceNumber: invoice.invoiceNumber, amount: parsed.data.amount },
    ...meta,
  });

  return Response.json(serializePrisma(result.payment), { status: 201 });
}
