import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { serializePrisma } from "@/lib/utils";

export async function GET(request: Request) {
  const { error } = await requireStaffPermission("clients:read");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  const clients = await prisma.clientProfile.findMany({
    where: q
      ? {
          OR: [
            { clientRef: { contains: q, mode: "insensitive" } },
            { companyName: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
            {
              user: {
                OR: [
                  { firstName: { contains: q, mode: "insensitive" } },
                  { lastName: { contains: q, mode: "insensitive" } },
                  { email: { contains: q, mode: "insensitive" } },
                ],
              },
            },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          isActive: true,
          isDemo: true,
          createdAt: true,
        },
      },
      _count: { select: { parcels: true, invoices: true } },
    },
  });

  return Response.json(serializePrisma(clients));
}
