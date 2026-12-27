import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { saveUpload } from "@/lib/uploads";
import { PHOTO_SHOTS } from "@/lib/shots";
import { parsePetForm } from "@/lib/petForm";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pet = await prisma.pet.findUnique({
      where: { id },
      include: { photos: true },
    });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "Solo el dueño puede cambiar la ficha." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json(
        { error: "La ficha de una mascota fallecida no se puede cambiar." },
        { status: 400 },
      );
    }

    const form = await req.formData();
    const parsed = parsePetForm(form);
    const fields = parsed.data;
    if (!fields) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const replacements = PHOTO_SHOTS.flatMap((shot) => {
      const file = form.get(shot.key);
      if (!(file instanceof File) || file.size === 0) return [];
      return [{ shotType: shot.key, file }];
    });

    const savedPhotos = await Promise.all(
      replacements.map(async (item) => ({
        shotType: item.shotType,
        filePath: await saveUpload(item.file, "pets"),
      })),
    );

    await prisma.$transaction(async (tx) => {
      await tx.pet.update({
        where: { id },
        data: fields,
      });
      for (const photo of savedPhotos) {
        await tx.petPhoto.upsert({
          where: { petId_shotType: { petId: id, shotType: photo.shotType } },
          update: { filePath: photo.filePath },
          create: { petId: id, shotType: photo.shotType, filePath: photo.filePath },
        });
      }
    });

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar la ficha.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
