import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/auth";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données invalides" },
      { status: 400 }
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { password: true },
  });
  if (!dbUser?.password) {
    return Response.json({ error: "Compte sans mot de passe local" }, { status: 400 });
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, dbUser.password);
  if (!valid) {
    return Response.json({ error: "Mot de passe actuel incorrect." }, { status: 400 });
  }

  const nextHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: nextHash },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CHANGE_PASSWORD",
    entity: "User",
    entityId: user.id,
    ...meta,
  });

  return Response.json({ success: true });
}
