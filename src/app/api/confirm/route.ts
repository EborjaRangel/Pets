import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashConsentToken } from "@/lib/consent";

export async function POST(req: Request) {
  const body = await req.json();
  const token = String(body.token ?? "").trim();
  const accepted = Boolean(body.accepted);

  if (!token) {
    return NextResponse.json({ error: "El enlace de confirmación no es válido." }, { status: 400 });
  }
  if (!accepted) {
    return NextResponse.json(
      { error: "Debes aceptar que te inscribiste de manera voluntaria al programa." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findFirst({
    where: { consentTokenHash: hashConsentToken(token) },
  });
  if (!user || !user.consentTokenExpiresAt || user.consentTokenExpiresAt < new Date()) {
    return NextResponse.json({ error: "El enlace de confirmación expiró o no es válido." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      voluntaryConsentAt: new Date(),
      consentTokenHash: null,
      consentTokenExpiresAt: null,
    },
  });

  return NextResponse.json({ ok: true });
}
