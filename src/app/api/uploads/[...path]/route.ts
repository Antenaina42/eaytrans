import { readFile } from "node:fs/promises";
import path from "node:path";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  const safeSegments = segments.map((s) => path.basename(s));
  const uploadRoot = path.join(process.cwd(), "uploads");
  const target = path.join(uploadRoot, ...safeSegments);

  if (!target.startsWith(uploadRoot)) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const bytes = await readFile(target);
    const ext = path.extname(target).replace(".", "").toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
