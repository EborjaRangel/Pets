import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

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

  const fileUrl = `/uploads/${folder}/${filename}`;
  const petPhoto = await prisma.petPhoto.findFirst({
    where: { filePath: fileUrl },
    include: { pet: true },
  });
  if (petPhoto?.pet.status === "FALLECIDA") {
    const session = await auth();
    if (!session?.user?.id || session.user.id !== petPhoto.pet.ownerId) {
      return NextResponse.json({ error: "Archivo no encontrado." }, { status: 404 });
    }
  }

  const stored = await prisma.storedUpload.findUnique({
    where: { folder_filename: { folder, filename } },
  });
  const cacheControl =
    petPhoto?.pet.status === "FALLECIDA"
      ? "private, no-store"
      : "public, max-age=604800, stale-while-revalidate=86400";
  if (stored) {
    return new NextResponse(new Uint8Array(stored.bytes), {
      headers: {
        "Content-Type": stored.mimeType,
        "Cache-Control": cacheControl,
      },
    });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "uploads", folder, filename);
    const bytes = await readFile(filePath);
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": mimeFromName(filename),
        "Cache-Control": cacheControl,
      },
    });
  } catch {
    return NextResponse.json({ error: "Archivo no encontrado." }, { status: 404 });
  }
}
