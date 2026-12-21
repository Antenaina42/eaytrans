import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { tariffSchema } from "@/lib/validations/finance";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET() {
  const { error } = await requireStaffPermission("finances:read");
  if (error) return error;

  const [tariffs, invoices, quotes, payments, exchangeRates, clients, parcels] =
    await Promise.all([
      prisma.tariff.findMany({ orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
      prisma.invoice.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
          },
          items: true,
          payments: true,
        },
      }),
      prisma.quote.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
          items: true,
        },
      }),
      prisma.payment.findMany({
        orderBy: { paidAt: "desc" },
        include: {
          invoice: { select: { invoiceNumber: true } },
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
        },
      }),
      prisma.exchangeRate.findMany({
        orderBy: { effectiveDate: "desc" },
        take: 15,
      }),
      prisma.clientProfile.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
      }),
      prisma.parcel.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, reference: true, name: true, clientProfileId: true },
      }),
    ]);

  return Response.json(
    serializePrisma({
      tariffs,
      invoices,
      quotes,
      payments,
      exchangeRates,
      clients,
      parcels,
    })
  );
}

export async function POST(request: Request) {
  const { user, error } = await requireStaffPermission("finances:write");
  if (error) return error;

  const body = await request.json();
  const parsed = tariffSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Tarif invalide" },
      { status: 400 }
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.tariff.updateMany({ data: { isDefault: false } });
    }
    return tx.tariff.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        pricePerKg: parsed.data.pricePerKg ?? null,
        pricePerM3: parsed.data.pricePerM3 ?? null,
        pickupFee: parsed.data.pickupFee ?? null,
        extraFee: parsed.data.extraFee ?? null,
        discountPercent: parsed.data.discountPercent ?? null,
        minimumCharge: parsed.data.minimumCharge ?? null,
        currency: parsed.data.currency,
        billingBasis: parsed.data.billingBasis,
        isActive: parsed.data.isActive,
        isDefault: parsed.data.isDefault,
      },
    });
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CREATE_TARIFF",
    entity: "Tariff",
    entityId: created.id,
    details: { name: created.name },
    ...meta,
  });

  return Response.json(serializePrisma(created), { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, error } = await requireStaffPermission("finances:write");
  if (error) return error;

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) {
    return Response.json({ error: "Identifiant tarif requis" }, { status: 400 });
  }

  const parsed = tariffSchema.partial().safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Données tarif invalides" }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) {
      await tx.tariff.updateMany({ data: { isDefault: false } });
    }
    return tx.tariff.update({
      where: { id },
      data: parsed.data,
    });
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_TARIFF",
    entity: "Tariff",
    entityId: id,
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
