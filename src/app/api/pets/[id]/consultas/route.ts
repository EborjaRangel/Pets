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
    const careDate = String(body.careDate ?? "").trim();
    const diagnosis = String(body.diagnosis ?? "").trim();
    const treatment = String(body.treatment ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(careDate)) {
      return NextResponse.json({ error: "Indica la fecha del tratamiento." }, { status: 400 });
    }
    if (!diagnosis) {
      return NextResponse.json({ error: "Indica el diagnóstico." }, { status: 400 });
    }
    if (!treatment) {
      return NextResponse.json({ error: "Indica el tratamiento." }, { status: 400 });
    }

    await prisma.petCareRecord.create({
      data: {
        petId: id,
        kind: "TRATAMIENTO",
        careDate: new Date(`${careDate}T00:00:00Z`),
        diagnosis,
        treatment,
        description: `${diagnosis} · ${treatment}`,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar el registro.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
