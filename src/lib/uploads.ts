import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function saveUpload(file: File, folder: string) {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WEBP.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Cada imagen debe pesar máximo 5 MB.");
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await prisma.storedUpload.create({
    data: {
      folder,
      filename,
      mimeType: file.type,
      bytes: buffer,
    },
  });

  if (!process.env.VERCEL) {
    try {
      const dir = path.join(process.cwd(), "public", "uploads", folder);
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), buffer);
    } catch {
      // En disco local la copia es opcional; la foto ya quedó en PostgreSQL.
    }
  }

  return `/uploads/${folder}/${filename}`;
}
