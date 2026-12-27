import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

function parseDeathDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  if (date.getTime() > todayUtc) return null;
  return date;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const pet = await prisma.pet.findUnique({ where: { id } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "Solo el dueño puede registrar el fallecimiento." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json({ error: "Esta mascota ya está registrada como fallecida." }, { status: 400 });
    }
    const deathDate = parseDeathDate(String(body.deathDate ?? ""));
    if (!deathDate) {
      return NextResponse.json({ error: "Indica la fecha de fallecimiento." }, { status: 400 });
    }
    const deathCause = String(body.deathCause ?? "").trim();

    await prisma.$transaction(async (tx) => {
      await tx.pet.update({
        where: { id },
        data: {
          status: "FALLECIDA",
          deathDate,
          deathCause: deathCause || null,
        },
      });
      await tx.lostAlert.updateMany({
        where: { petId: id, status: { in: ["ABIERTA", "EN_SEGUIMIENTO"] } },
        data: { status: "CERRADA" },
      });
    });

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar.";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 400 });
  }
}
