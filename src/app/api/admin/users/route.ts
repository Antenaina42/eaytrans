import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { UserRole } from "@/generated/prisma/enums";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

const createUserSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole),
  password: z.string().min(8),
});

export async function GET() {
  const { error } = await requireStaffPermission("users:read");
  if (error) return error;

  const [users, roles, permissions] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        isDemo: true,
        createdAt: true,
      },
    }),
    prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
      },
    }),
    prisma.permission.findMany({ orderBy: [{ module: "asc" }, { code: "asc" }] }),
  ]);

  return Response.json(serializePrisma({ users, roles, permissions }));
}

export async function POST(request: Request) {
  const { user: currentUser, error } = await requireStaffPermission("users:write");
  if (error) return error;

  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données utilisateur invalides" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json(
      { error: "Cet email est déjà utilisé." },
      { status: 409 }
    );
  }

  const roleDef = await prisma.role.findUnique({ where: { code: parsed.data.role } });
  const hash = await bcrypt.hash(parsed.data.password, 10);

  const created = await prisma.user.create({
    data: {
      email,
      password: hash,
      firstName: parsed.data.firstName.trim(),
      lastName: parsed.data.lastName.trim(),
      phone: parsed.data.phone?.trim() || null,
      role: parsed.data.role,
      roleId: roleDef?.id ?? null,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: currentUser.id,
    action: "CREATE_STAFF_USER",
    entity: "User",
    entityId: created.id,
    details: { email, role: parsed.data.role },
    ...meta,
  });

  return Response.json(serializePrisma(created), { status: 201 });
}

export async function PATCH(request: Request) {
  const { user: currentUser, error } = await requireStaffPermission("users:write");
  if (error) return error;

  const body = await request.json();
  const userId = String(body.userId || "");
  if (!userId) {
    return Response.json({ error: "Identifiant utilisateur requis" }, { status: 400 });
  }

  if (userId === currentUser.id && body.isActive === false) {
    return Response.json(
      { error: "Vous ne pouvez pas désactiver votre propre compte." },
      { status: 400 }
    );
  }

  const roleDef = body.role
    ? await prisma.role.findUnique({ where: { code: body.role as UserRole } })
    : null;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(typeof body.isActive === "boolean" && { isActive: body.isActive }),
      ...(body.role && { role: body.role as UserRole, roleId: roleDef?.id ?? null }),
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: currentUser.id,
    action: "UPDATE_USER_ROLE_STATUS",
    entity: "User",
    entityId: userId,
    details: { role: body.role, isActive: body.isActive },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
