import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { exchangeRateSchema } from "@/lib/validations/finance";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function POST(request: Request) {
  const { user, error } = await requireStaffPermission("finances:write");
  if (error) return error;

  const body = await request.json();
  const parsed = exchangeRateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Taux invalide" },
      { status: 400 }
    );
  }

  const effectiveDate = new Date(parsed.data.effectiveDate);
  const created = await prisma.exchangeRate.upsert({
    where: {
      fromCurrency_toCurrency_effectiveDate: {
        fromCurrency: parsed.data.fromCurrency,
        toCurrency: parsed.data.toCurrency,
        effectiveDate,
      },
    },
    update: { rate: parsed.data.rate },
    create: {
      fromCurrency: parsed.data.fromCurrency,
      toCurrency: parsed.data.toCurrency,
      rate: parsed.data.rate,
      effectiveDate,
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_EXCHANGE_RATE",
    entity: "ExchangeRate",
    entityId: created.id,
    details: { rate: parsed.data.rate },
    ...meta,
  });

  return Response.json(serializePrisma(created), { status: 201 });
}
