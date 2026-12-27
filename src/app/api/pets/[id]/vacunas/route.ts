import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const pet = await prisma.pet.findUnique({ where: { id } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "Solo el dueño puede cambiar las vacunas." }, { status: 403 });
    }
    if (pet.status === "FALLECIDA") {
      return NextResponse.json({ error: "Las vacunas de una mascota fallecida no se pueden cambiar." }, { status: 400 });
    }

    const body = await req.json();
    const vaccines = String(body.vaccines ?? "").trim();
    if (!vaccines) {
      return NextResponse.json({ error: "Indica las vacunas." }, { status: 400 });
    }

    await prisma.pet.update({
      where: { id },
      data: { vaccines },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron guardar las vacunas.";
    const status = message === "UNAUTHENTICATED" ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
