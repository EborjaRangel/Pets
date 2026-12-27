import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { saveUpload } from "@/lib/uploads";
import { persistAlertTrack } from "@/lib/alertTrack";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const alert = await prisma.lostAlert.findUnique({ where: { id } });
    if (!alert || alert.status === "CERRADA" || alert.status === "RECUPERADA") {
      return NextResponse.json({ error: "La alerta no está abierta." }, { status: 400 });
    }
    const form = await req.formData();
    const photo = form.get("photo");
    if (!(photo instanceof File) || photo.size === 0) {
      return NextResponse.json({ error: "Debes enviar una foto del avistamiento." }, { status: 400 });
    }
    const photoPath = await saveUpload(photo, "sightings");
    const sighting = await prisma.sighting.create({
      data: {
        alertId: alert.id,
        userId: user.id,
        photoPath,
        lat: Number(form.get("lat")),
        lng: Number(form.get("lng")),
        comment: String(form.get("comment") ?? "").trim(),
      },
    });
    await prisma.lostAlert.update({
      where: { id: alert.id },
      data: { status: "EN_SEGUIMIENTO" },
    });
    await prisma.alertUpdate.create({
      data: {
        alertId: alert.id,
        authorId: user.id,
        note: "Nuevo avistamiento recibido.",
      },
    });
    try {
      await persistAlertTrack(alert.id);
    } catch {
      // El avistamiento ya quedó guardado; el seguimiento recalcula el tracking al abrirse.
    }
    return NextResponse.json({ id: sighting.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar el avistamiento.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 400 });
  }
}
