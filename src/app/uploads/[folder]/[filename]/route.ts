import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SAFE = /^[a-zA-Z0-9._-]+$/;

function mimeFromName(filename: string) {
  if (filename.endsWith(".png")) return "image/png";
  if (filename.endsWith(".webp")) return "image/webp";
  if (filename.endsWith(".svg")) return "image/svg+xml";
  return "image/jpeg";
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ folder: string; filename: string }> },
) {
  const { folder, filename } = await params;
  if (!SAFE.test(folder) || !SAFE.test(filename)) {
    return NextResponse.json({ error: "Archivo no válido." }, { status: 400 });
  }

  const stored = await prisma.storedUpload.findUnique({
    where: { folder_filename: { folder, filename } },
  });
  if (stored) {
    return new NextResponse(new Uint8Array(stored.bytes), {
      headers: {
        "Content-Type": stored.mimeType,
        "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "uploads", folder, filename);
    const bytes = await readFile(filePath);
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": mimeFromName(filename),
        "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Archivo no encontrado." }, { status: 404 });
  }
}
