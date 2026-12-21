import prisma from "@/lib/prisma";
import type { NotificationType, UserRole } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

export interface ChannelStatus {
  channel: "IN_APP" | "EMAIL" | "WHATSAPP" | "SMS";
  label: string;
  configured: boolean;
  enabledInSettings: boolean;
  details: string;
}

export async function getNotificationChannelStatuses(): Promise<ChannelStatus[]> {
  const settings = await prisma.companySettings.findFirst();

  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  const whatsappConfigured = Boolean(
    process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );
  const smsConfigured = Boolean(process.env.SMS_API_KEY);

  return [
    {
      channel: "IN_APP",
      label: "Notifications dans l'application",
      configured: true,
      enabledInSettings: true,
      details: "Actif et stocké en base de données PostgreSQL.",
    },
    {
      channel: "EMAIL",
      label: "Email (SMTP / Transactionnel)",
      configured: smtpConfigured,
      enabledInSettings: settings?.emailProviderEnabled ?? false,
      details: smtpConfigured
        ? `Serveur SMTP configuré (${process.env.SMTP_HOST}).`
        : "Non configuré (ajoutez SMTP_HOST, SMTP_USER, SMTP_PASS dans .env).",
    },
    {
      channel: "WHATSAPP",
      label: "WhatsApp Business API",
      configured: whatsappConfigured,
      enabledInSettings: settings?.whatsappProviderEnabled ?? false,
      details: whatsappConfigured
        ? "Token WhatsApp Business configuré."
        : "Non configuré (ajoutez WHATSAPP_API_TOKEN et WHATSAPP_PHONE_NUMBER_ID).",
    },
    {
      channel: "SMS",
      label: "Passerelle SMS",
      configured: smsConfigured,
      enabledInSettings: settings?.smsProviderEnabled ?? false,
      details: smsConfigured
        ? "Clé API SMS configurée."
        : "Non configuré (ajoutez SMS_API_KEY dans .env).",
    },
  ];
}

export async function createNotification(params: {
  userId: string;
  type?: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: Prisma.InputJsonValue;
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type ?? "INFO",
      channel: "IN_APP",
      deliveryStatus: "DELIVERED",
      title: params.title,
      message: params.message,
      link: params.link,
      metadata: params.metadata,
    },
  });
}

export async function notifyStaff(params: {
  roles?: UserRole[];
  type?: NotificationType;
  title: string;
  message: string;
  link?: string;
  metadata?: Prisma.InputJsonValue;
}) {
  const targetRoles: UserRole[] = params.roles ?? [
    "SUPER_ADMIN",
    "ADMIN",
    "LOGISTICS_AGENT",
    "RECEPTION_AGENT",
  ];

  const staff = await prisma.user.findMany({
    where: {
      role: { in: targetRoles },
      isActive: true,
    },
    select: { id: true },
  });

  if (staff.length === 0) return [];

  return prisma.notification.createMany({
    data: staff.map((u) => ({
      userId: u.id,
      type: params.type ?? "INFO",
      channel: "IN_APP",
      deliveryStatus: "DELIVERED",
      title: params.title,
      message: params.message,
      link: params.link,
      metadata: params.metadata,
    })),
  });
}
