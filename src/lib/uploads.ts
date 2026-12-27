import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";

const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024;

export async function saveUpload(file: File, folder: string) {
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("Cada imagen debe pesar máximo 15 MB.");
  }

  const input = Buffer.from(await file.arrayBuffer());
  let bytes: Buffer;
  try {
    const meta = await sharp(input, { failOn: "none" }).metadata();
    const alreadyReady =
      meta.format === "jpeg" &&
      (meta.width ?? 0) > 0 &&
      (meta.height ?? 0) > 0 &&
      (meta.width ?? 0) <= 1600 &&
      (meta.height ?? 0) <= 1600 &&
      (!meta.orientation || meta.orientation === 1) &&
      input.length <= 900_000;
    bytes = alreadyReady
      ? input
      : await sharp(input)
          .rotate()
          .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
          .jpeg({ quality: 82 })
          .toBuffer();
  } catch {
    throw new Error("Solo se permiten fotos JPG, PNG, WEBP o fotos del celular.");
  }

  const filename = `${randomUUID()}.jpg`;

  await prisma.storedUpload.create({
    data: {
      folder,
      filename,
      mimeType: "image/jpeg",
      bytes: new Uint8Array(bytes),
    },
  });

  if (!process.env.VERCEL) {
    try {
      const dir = path.join(process.cwd(), "public", "uploads", folder);
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), bytes);
    } catch {
      // En disco local la copia es opcional; la foto ya quedó en PostgreSQL.
    }
  }

  return `/uploads/${folder}/${filename}`;
}
