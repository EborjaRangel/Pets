import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { saveUpload } from "@/lib/uploads";
import { buildFolio } from "@/lib/folio";
import { PHOTO_SHOTS } from "@/lib/shots";
import { isValidBreed } from "@/lib/breeds";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "DUENO") {
      return NextResponse.json({ error: "Solo un dueño puede registrar mascotas." }, { status: 403 });
    }

    const form = await req.formData();
    const species = String(form.get("species") ?? "");
    if (species !== "PERRO" && species !== "GATO") {
      return NextResponse.json({ error: "Solo se registran perros y gatos." }, { status: 400 });
    }

    const breed = String(form.get("breed") ?? "").trim();
    if (!isValidBreed(species, breed)) {
      return NextResponse.json({ error: "Selecciona una raza de la lista." }, { status: 400 });
    }

    const files = PHOTO_SHOTS.map((shot) => form.get(shot.key));
    if (files.some((file) => !(file instanceof File) || file.size === 0)) {
      return NextResponse.json({ error: "Debes subir las 5 fotos de la mascota." }, { status: 400 });
    }

    const saved: { shotType: (typeof PHOTO_SHOTS)[number]["key"]; filePath: string }[] = [];
    for (let i = 0; i < PHOTO_SHOTS.length; i += 1) {
      const filePath = await saveUpload(files[i] as File, "pets");
      saved.push({ shotType: PHOTO_SHOTS[i].key, filePath });
    }

    const pet = await prisma.$transaction(async (tx) => {
      const created = await tx.pet.create({
        data: {
          ownerId: user.id,
          folio: buildFolio(species),
          name: String(form.get("name") ?? "").trim(),
          species,
          breed,
          sex: String(form.get("sex") ?? "MACHO") === "HEMBRA" ? "HEMBRA" : "MACHO",
          ageYears: Number(form.get("ageYears") ?? 0),
          color: String(form.get("color") ?? "").trim(),
          marks: String(form.get("marks") ?? "").trim(),
          sterilized: String(form.get("sterilized") ?? "") === "true",
          vaccines: String(form.get("vaccines") ?? "").trim(),
          microchip: String(form.get("microchip") ?? "").trim() || null,
        },
      });
      await tx.petPhoto.createMany({
        data: saved.map((photo) => ({ ...photo, petId: created.id })),
      });
      return created;
    });

    return NextResponse.json({ id: pet.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar la mascota.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
