import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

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
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/${folder}/${filename}`;
}
