import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { serializePrisma } from "@/lib/utils";

export async function GET(request: Request) {
  const { error } = await requireStaffPermission("logs:read");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("export");

  if (mode === "backup") {
    const [settings, clientsCount, parcelsCount, containersCount, shipmentsCount, invoicesCount] =
      await Promise.all([
        prisma.companySettings.findFirst(),
        prisma.clientProfile.count(),
        prisma.parcel.count(),
        prisma.container.count(),
        prisma.shipment.count(),
        prisma.invoice.count(),
      ]);

    const logs = await prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 250,
    });

    const payload = serializePrisma({
      exportedAt: new Date().toISOString(),
      summary: {
        clientsCount,
        parcelsCount,
        containersCount,
        shipmentsCount,
        invoicesCount,
      },
      settings,
      recentAuditLogs: logs,
    });

    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="exportation-plateforme-audit-${Date.now()}.json"`,
      },
    });
  }

  const entity = searchParams.get("entity")?.trim();
  const logs = await prisma.activityLog.findMany({
    where: entity ? { entity } : undefined,
    orderBy: { createdAt: "desc" },
    take: 120,
    include: {
      user: { select: { firstName: true, lastName: true, email: true, role: true } },
    },
  });

  return Response.json(serializePrisma(logs));
}
