import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { serializePrisma } from "@/lib/utils";
import { getNotificationChannelStatuses } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET() {
  const { error } = await requireStaffPermission("settings:read");
  if (error) return error;

  const [settings, warehouses, docTemplates, containerTemplates, channels] =
    await Promise.all([
      prisma.companySettings.findFirst(),
      prisma.warehouse.findMany({ include: { locations: { orderBy: { code: "asc" } } } }),
      prisma.documentTemplate.findMany({ orderBy: { type: "asc" } }),
      prisma.containerTemplate.findMany({ orderBy: { capacityM3: "asc" } }),
      getNotificationChannelStatuses(),
    ]);

  return Response.json(
    serializePrisma({
      settings,
      warehouses,
      docTemplates,
      containerTemplates,
      channels,
    })
  );
}

export async function PATCH(request: Request) {
  const { user, error } = await requireStaffPermission("settings:write");
  if (error) return error;

  const body = await request.json();

  if (body.kind === "DOCUMENT_TEMPLATE" && body.id) {
    const updated = await prisma.documentTemplate.update({
      where: { id: String(body.id) },
      data: {
        headerText: body.headerText ?? null,
        footerText: body.footerText ?? null,
        legalMentions: body.legalMentions ?? null,
        isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      },
    });
    return Response.json(serializePrisma(updated));
  }

  if (body.kind === "WAREHOUSE_LOCATION" && body.warehouseId && body.code) {
    const loc = await prisma.warehouseLocation.create({
      data: {
        warehouseId: String(body.warehouseId),
        code: String(body.code).trim().toUpperCase(),
        zone: body.zone ? String(body.zone).trim() : null,
        shelf: body.shelf ? String(body.shelf).trim() : null,
        level: body.level ? String(body.level).trim() : "RDC",
      },
    });
    return Response.json(serializePrisma(loc), { status: 201 });
  }

  const existing = await prisma.companySettings.findFirst();
  const data = {
    companyName: body.companyName || "Exportation Plateforme",
    email: body.email ?? null,
    phone: body.phone ?? null,
    whatsapp: body.whatsapp ?? null,
    website: body.website ?? null,
    address: body.address ?? null,
    city: body.city ?? null,
    postalCode: body.postalCode ?? null,
    country: body.country || "France",
    registrationNumber: body.registrationNumber ?? null,
    vatNumber: body.vatNumber ?? null,
    defaultDeparturePort: body.defaultDeparturePort ?? null,
    defaultArrivalPort: body.defaultArrivalPort ?? null,
    warehouseOpeningHours: body.warehouseOpeningHours ?? null,
    warehouseAddress: body.warehouseAddress ?? null,
    dropOffInstructions: body.dropOffInstructions ?? null,
    containerAlertThreshold50:
      typeof body.containerAlertThreshold50 === "boolean"
        ? body.containerAlertThreshold50
        : true,
    containerAlertThreshold75:
      typeof body.containerAlertThreshold75 === "boolean"
        ? body.containerAlertThreshold75
        : true,
    containerAlertThreshold90:
      typeof body.containerAlertThreshold90 === "boolean"
        ? body.containerAlertThreshold90
        : true,
    financialModuleEnabled:
      typeof body.financialModuleEnabled === "boolean"
        ? body.financialModuleEnabled
        : true,
    emailProviderEnabled:
      typeof body.emailProviderEnabled === "boolean"
        ? body.emailProviderEnabled
        : false,
    whatsappProviderEnabled:
      typeof body.whatsappProviderEnabled === "boolean"
        ? body.whatsappProviderEnabled
        : false,
    smsProviderEnabled:
      typeof body.smsProviderEnabled === "boolean"
        ? body.smsProviderEnabled
        : false,
    defaultCurrency: body.defaultCurrency || "EUR",
    defaultTaxRate: Number(body.defaultTaxRate ?? 0),
    invoicePrefix: body.invoicePrefix || "FAC",
    quotePrefix: body.quotePrefix || "DEV",
    termsOfService: body.termsOfService ?? null,
    privacyPolicy: body.privacyPolicy ?? null,
    legalNotice: body.legalNotice ?? null,
  };

  const saved = existing
    ? await prisma.companySettings.update({ where: { id: existing.id }, data })
    : await prisma.companySettings.create({ data });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_COMPANY_SETTINGS",
    entity: "CompanySettings",
    entityId: saved.id,
    ...meta,
  });

  return Response.json(serializePrisma(saved));
}
