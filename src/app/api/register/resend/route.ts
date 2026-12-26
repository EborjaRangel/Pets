import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { issueAndSendConsent } from "@/lib/send-consent";

export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Indica el correo." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.voluntaryConsentAt) {
    try {
      await issueAndSendConsent(user.id);
    } catch {
      return NextResponse.json({ error: "No se pudo reenviar el correo." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
