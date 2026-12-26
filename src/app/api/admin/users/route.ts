import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const passwordHash = await bcrypt.hash(String(body.password ?? "Temporal123!"), 10);
    const firstName = String(body.firstName ?? body.fullName ?? "").trim();
    const lastName = String(body.lastName ?? "Alcaldía").trim();
    const secondLastName = String(body.secondLastName ?? "").trim();
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        secondLastName: secondLastName || null,
        fullName: [firstName, lastName, secondLastName].filter(Boolean).join(" "),
        email,
        passwordHash,
        phone: String(body.phone ?? "").trim(),
        role: body.role === "ADMIN" ? "ADMIN" : "DUENO",
      },
    });
    return NextResponse.json({ id: user.id });
  } catch {
    return NextResponse.json({ error: "No se pudo crear el usuario." }, { status: 400 });
  }
}
