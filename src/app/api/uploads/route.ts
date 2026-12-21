import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getCurrentUser } from "@/lib/auth";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

const MAX_BYTES = Number(process.env.MAX_FILE_SIZE || 10 * 1024 * 1024);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "parcels");
    const folder = ["parcels", "receptions", "shipments", "branding"].includes(folderRaw)
      ? folderRaw
      : "parcels";

    if (!(file instanceof File)) {
      return Response.json({ error: "Fichier manquant" }, { status: 400 });
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return Response.json(
        { error: "Format non supporté (JPG, PNG, WEBP ou PDF uniquement)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return Response.json(
        { error: "Fichier trop volumineux (max. 10 Mo)." },
        { status: 400 }
      );
    }

    const uploadRoot = path.join(process.cwd(), "uploads");
    const targetDir = path.join(uploadRoot, folder);
    await mkdir(targetDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const fullPath = path.join(targetDir, filename);
    const arrayBuffer = await file.arrayBuffer();
    await writeFile(fullPath, Buffer.from(arrayBuffer));

    return Response.json({
      url: `/api/uploads/${folder}/${filename}`,
      name: file.name,
      size: file.size,
      type: file.type,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return Response.json(
      { error: "Impossible d'enregistrer le fichier." },
      { status: 500 }
    );
  }
}
