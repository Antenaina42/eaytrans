import { z } from "zod";
import prisma from "@/lib/prisma";
import { notifyStaff } from "@/lib/notifications";

const contactSchema = z.object({
  fullName: z.string().min(2, "Nom complet requis"),
  email: z.string().email("Adresse email invalide"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Objet requis"),
  message: z.string().min(10, "Message trop court (min. 10 caractères)"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const saved = await prisma.contactMessage.create({
      data: parsed.data,
    });

    await notifyStaff({
      roles: ["SUPER_ADMIN", "ADMIN"],
      type: "INFO",
      title: `Nouveau message contact : ${parsed.data.subject}`,
      message: `${parsed.data.fullName} (${parsed.data.email}) a envoyé un message depuis le site public.`,
      link: "/admin/notifications",
    });

    return Response.json({ success: true, id: saved.id }, { status: 201 });
  } catch (err) {
    console.error("Contact error:", err);
    return Response.json(
      { error: "Impossible d'enregistrer votre message pour le moment." },
      { status: 500 }
    );
  }
}
