import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const alert = await prisma.lostAlert.findUnique({ where: { id }, include: { pet: true } });
    if (!alert) return NextResponse.json({ error: "Alerta no encontrada." }, { status: 404 });
    if (alert.reporterId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Solo el dueño que reportó puede actualizar el seguimiento." }, { status: 403 });
    }
    const status = String(body.status ?? "");
    if (!["ABIERTA", "EN_SEGUIMIENTO", "RECUPERADA", "CERRADA"].includes(status)) {
      return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    }
    const recoveredAt =
      status === "RECUPERADA"
        ? (alert.recoveredAt ?? new Date())
        : status === "ABIERTA" || status === "EN_SEGUIMIENTO"
          ? null
          : alert.recoveredAt;
    await prisma.lostAlert.update({
      where: { id },
      data: { status: status as typeof alert.status, recoveredAt },
    });
    if (status === "RECUPERADA" || status === "CERRADA") {
      await prisma.pet.update({ where: { id: alert.petId }, data: { status: "ACTIVA" } });
    }
    if (body.note) {
      await prisma.alertUpdate.create({
        data: { alertId: id, authorId: user.id, note: String(body.note) },
      });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
