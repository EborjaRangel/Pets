import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskEmail } from "@/lib/maskEmail";
import { issueAndSendPasswordReset } from "@/lib/send-reset";

export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Indica un correo válido." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "Ese correo no está registrado." }, { status: 404 });
  }

  try {
    await issueAndSendPasswordReset(user.id);
  } catch {
    return NextResponse.json({ error: "No se pudo enviar el correo de recuperación." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, maskedEmail: maskEmail(user.email) });
}
