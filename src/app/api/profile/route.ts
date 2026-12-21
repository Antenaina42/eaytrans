import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validations/auth";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const [dbUser, logs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
        clientProfile: true,
      },
    }),
    prisma.activityLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return Response.json(serializePrisma({ user: dbUser, logs }));
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données invalides" },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.user.update({
      where: { id: user.id },
      data: {
        firstName: parsed.data.firstName.trim(),
        lastName: parsed.data.lastName.trim(),
        phone: parsed.data.phone?.trim() || null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        clientProfile: true,
      },
    });

    if (user.clientProfileId) {
      await tx.clientProfile.update({
        where: { id: user.clientProfileId },
        data: {
          companyName: parsed.data.companyName?.trim() || null,
          address: parsed.data.address?.trim() || null,
          address2: parsed.data.address2?.trim() || null,
          city: parsed.data.city?.trim() || null,
          postalCode: parsed.data.postalCode?.trim() || null,
          ...(parsed.data.gdprMarketingConsent !== undefined && {
            gdprMarketingConsent: parsed.data.gdprMarketingConsent,
          }),
        },
      });
    }

    return u;
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_PROFILE",
    entity: "User",
    entityId: user.id,
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
