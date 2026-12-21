import prisma from "@/lib/prisma";
import { getCurrentUser, requireStaffPermission } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import { serializePrisma } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const contactMessages = isStaffRole(user.role)
    ? await prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      })
    : [];

  return Response.json(
    serializePrisma({
      notifications,
      contactMessages,
    })
  );
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const body = await request.json();

  if (body.markContactReadId && isStaffRole(user.role)) {
    await prisma.contactMessage.update({
      where: { id: String(body.markContactReadId) },
      data: { isRead: true },
    });
    return Response.json({ success: true });
  }

  if (body.markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return Response.json({ success: true });
  }

  if (body.id) {
    await prisma.notification.updateMany({
      where: { id: String(body.id), userId: user.id },
      data: { isRead: true },
    });
    return Response.json({ success: true });
  }

  return Response.json({ error: "Action invalide" }, { status: 400 });
}

export async function POST(request: Request) {
  const { error } = await requireStaffPermission("notifications:write");
  if (error) return error;

  const body = await request.json();
  const userId = String(body.userId || "");
  const title = String(body.title || "").trim();
  const message = String(body.message || "").trim();
  const link = body.link ? String(body.link) : undefined;

  if (!userId || !title || !message) {
    return Response.json(
      { error: "Destinataire, titre et message requis" },
      { status: 400 }
    );
  }

  const notif = await createNotification({
    userId,
    type: body.type || "INFO",
    title,
    message,
    link,
  });

  return Response.json(serializePrisma(notif), { status: 201 });
}
