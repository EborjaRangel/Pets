import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await requireUser();
    const pets = await prisma.pet.findMany({
      where: { ownerId: user.id, status: { not: "FALLECIDA" } },
      select: { id: true, name: true, folio: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ pets });
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
}
