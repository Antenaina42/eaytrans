import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { generateReference } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";
import { notifyStaff } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return Response.json(
        { error: "Un compte existe déjà avec cette adresse email." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    const clientRole = await prisma.role.findUnique({ where: { code: "CLIENT" } });
    const clientRef = generateReference("CLI");

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName: parsed.data.firstName.trim(),
          lastName: parsed.data.lastName.trim(),
          phone: parsed.data.phone.trim(),
          role: "CLIENT",
          roleId: clientRole?.id ?? null,
          isActive: true,
          clientProfile: {
            create: {
              clientRef,
              companyName: parsed.data.companyName?.trim() || null,
              address: parsed.data.address?.trim() || null,
              postalCode: parsed.data.postalCode?.trim() || null,
              city: parsed.data.city?.trim() || null,
              country: "France",
              gdprConsentAt: new Date(),
            },
          },
        },
        include: { clientProfile: true },
      });

      await tx.notification.create({
        data: {
          userId: created.id,
          type: "SUCCESS",
          title: "Bienvenue sur Exportation Plateforme",
          message:
            "Votre compte client est actif. Vous pouvez dès maintenant déclarer vos colis vers Madagascar.",
          link: "/client/colis/nouveau",
        },
      });

      return created;
    });

    const meta = extractRequestMeta(request);
    await logActivity({
      userId: user.id,
      action: "CLIENT_REGISTER",
      entity: "User",
      entityId: user.id,
      details: { email: user.email, clientRef },
      ...meta,
    });

    await notifyStaff({
      roles: ["SUPER_ADMIN", "ADMIN"],
      type: "INFO",
      title: "Nouveau client inscrit",
      message: `${user.firstName} ${user.lastName} (${clientRef}) vient de créer un compte expéditeur.`,
      link: "/admin/clients",
    });

    return Response.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          clientRef,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return Response.json(
      { error: "Impossible de créer le compte pour le moment." },
      { status: 500 }
    );
  }
}
