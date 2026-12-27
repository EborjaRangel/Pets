import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { vaccinesForSpecies } from "@/lib/vaccines";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pet = await prisma.pet.findUnique({ where: { id } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "Solo el dueño puede registrar vacunas." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json({ error: "Las vacunas de una mascota fallecida no se pueden cambiar." }, { status: 400 });
    }

    const body = await req.json();
    const appliedDate = String(body.appliedDate ?? "").trim();
    const selected: string[] = Array.isArray(body.vaccines)
      ? body.vaccines.map((item: unknown) => String(item).trim())
      : [];
    const allowed = new Set<string>(vaccinesForSpecies(pet.species));
    const vaccines: string[] = [...new Set(selected.filter((name) => allowed.has(name)))];

    if (!/^\d{4}-\d{2}-\d{2}$/.test(appliedDate)) {
      return NextResponse.json({ error: "Indica la fecha de aplicación." }, { status: 400 });
    }
    if (vaccines.length === 0) {
      return NextResponse.json({ error: "Selecciona al menos una vacuna." }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.petVaccineRecord.createMany({
        data: vaccines.map((vaccine) => ({
          petId: id,
          vaccine,
          appliedDate: new Date(`${appliedDate}T00:00:00Z`),
        })),
      });
      const records = await tx.petVaccineRecord.findMany({
        where: { petId: id },
        orderBy: [{ appliedDate: "desc" }, { createdAt: "desc" }],
      });
      const summary = [...new Set(records.map((record) => record.vaccine))].join(", ");
      await tx.pet.update({
        where: { id },
        data: { vaccines: summary || pet.vaccines },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron guardar las vacunas.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
