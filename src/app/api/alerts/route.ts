import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const pet = await prisma.pet.findUnique({ where: { id: String(body.petId ?? "") } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "No puedes reportar esa mascota." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json({ error: "No puedes reportar una mascota fallecida." }, { status: 400 });
    }

    const alert = await prisma.$transaction(async (tx) => {
      const created = await tx.lostAlert.create({
        data: {
          petId: pet.id,
          reporterId: user.id,
          description: String(body.description ?? "").trim(),
          lat: Number(body.lat),
          lng: Number(body.lng),
          coloniaHint: user.profile?.colonia ?? null,
          status: "ABIERTA",
        },
      });
      await tx.pet.update({ where: { id: pet.id }, data: { status: "EXTRAVIADA" } });
      await tx.alertUpdate.create({
        data: {
          alertId: created.id,
          authorId: user.id,
          note: "Alerta publicada. Se notificó a los dueños registrados.",
        },
      });
      const owners = await tx.user.findMany({
        where: { role: "DUENO", active: true },
        select: { id: true },
      });
      await tx.notification.createMany({
        data: owners.map((owner) => ({
          userId: owner.id,
          alertId: created.id,
          title: `Mascota extraviada: ${pet.name}`,
          body: `${pet.species === "PERRO" ? "Perro" : "Gato"} ${pet.color}. Revisa el mapa de la alerta.`,
        })),
      });
      return created;
    });

    return NextResponse.json({ id: alert.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear la alerta.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 400 });
  }
}
