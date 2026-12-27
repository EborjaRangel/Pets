import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pet = await prisma.pet.findUnique({ where: { id } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "Solo el dueño puede agregar consultas y tratamientos." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json(
        { error: "No se pueden agregar consultas o tratamientos a una mascota fallecida." },
        { status: 400 },
      );
    }

    const body = await req.json();
    const kind = String(body.kind ?? "").trim();
    const careDate = String(body.careDate ?? "").trim();
    const description = String(body.description ?? "").trim();
    if (kind !== "CONSULTA" && kind !== "TRATAMIENTO") {
      return NextResponse.json({ error: "Elige consulta o tratamiento." }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(careDate)) {
      return NextResponse.json({ error: "Indica la fecha." }, { status: 400 });
    }
    if (!description) {
      return NextResponse.json({ error: "Describe la consulta o el tratamiento." }, { status: 400 });
    }

    await prisma.petCareRecord.create({
      data: {
        petId: id,
        kind,
        careDate: new Date(`${careDate}T00:00:00Z`),
        description,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar el registro.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
