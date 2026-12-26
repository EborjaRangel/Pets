import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { birthDateFromCurp, isAdultBirthDate, isValidCurp, normalizeCurp } from "@/lib/curp";
import { buildFullName } from "@/lib/owner";
import { issueAndSendConsent } from "@/lib/send-consent";

export async function POST(req: Request) {
  try {
    return await registerOwner(req);
  } catch {
    return NextResponse.json({ error: "No se pudo registrar." }, { status: 500 });
  }
}

async function registerOwner(req: Request) {
  const body = await req.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const postalCode = String(body.postalCode ?? "").trim();
  const colonia = String(body.colonia ?? "").trim();
  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const secondLastName = String(body.secondLastName ?? "").trim();
  const birthDate = String(body.birthDate ?? "").trim();
  const curp = normalizeCurp(String(body.curp ?? ""));
  const password = String(body.password ?? "");
  const confirmPassword = String(body.confirmPassword ?? "");
  const phone = String(body.phone ?? "").trim();
  const street = String(body.street ?? "").trim();
  const extNumber = String(body.extNumber ?? "").trim();
  const lat = Number(body.lat);
  const lng = Number(body.lng);

  if (!firstName || !lastName || !email || password.length < 8 || phone.length < 10 || !street || !extNumber) {
    return NextResponse.json({ error: "Completa todos los datos del registro." }, { status: 400 });
  }
  if (password !== confirmPassword) {
    return NextResponse.json({ error: "Las contraseñas no coinciden." }, { status: 400 });
  }
  if (!birthDate || !isAdultBirthDate(birthDate)) {
    return NextResponse.json({ error: "El dueño debe ser mayor de 18 años." }, { status: 400 });
  }
  if (!isValidCurp(curp)) {
    return NextResponse.json({ error: "El CURP no es válido." }, { status: 400 });
  }
  if (birthDateFromCurp(curp) !== birthDate) {
    return NextResponse.json({ error: "El CURP no coincide con la fecha de nacimiento." }, { status: 400 });
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "No se pudo georreferenciar el domicilio." }, { status: 400 });
  }

  const catalog = await prisma.coloniaCoyoacan.findFirst({ where: { postalCode, name: colonia } });
  if (!catalog) {
    return NextResponse.json({ error: "Solo se aceptan domicilios de Coyoacán." }, { status: 400 });
  }

  const emailTaken = await prisma.user.findUnique({ where: { email } });
  if (emailTaken) {
    return NextResponse.json({ error: "Ese correo ya está registrado." }, { status: 409 });
  }

  const curpTaken = await prisma.user.findUnique({ where: { curp } });
  if (curpTaken) {
    return NextResponse.json({ error: "Ese CURP ya está registrado." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const fullName = buildFullName(firstName, lastName, secondLastName);

  let userId = "";
  try {
    userId = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          secondLastName: secondLastName || null,
          fullName,
          birthDate: new Date(`${birthDate}T00:00:00Z`),
          curp,
          email,
          passwordHash,
          phone,
          role: "DUENO",
        },
      });
      await tx.ownerProfile.create({
        data: {
          userId: user.id,
          street,
          extNumber,
          colonia,
          postalCode,
          lat,
          lng,
        },
      });
      const openAlerts = await tx.lostAlert.findMany({
        where: { status: { in: ["ABIERTA", "EN_SEGUIMIENTO"] } },
        include: { pet: true },
      });
      if (openAlerts.length > 0) {
        await tx.notification.createMany({
          data: openAlerts.map((alert) => ({
            userId: user.id,
            alertId: alert.id,
            title: `Mascota extraviada: ${alert.pet.name}`,
            body: `${alert.pet.species === "PERRO" ? "Perro" : "Gato"} ${alert.pet.color}. Revisa el mapa de la alerta.`,
          })),
        });
      }
      return user.id;
    });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code === "P2002") {
      return NextResponse.json({ error: "Ese CURP o correo ya está registrado." }, { status: 409 });
    }
    throw error;
  }

  try {
    await issueAndSendConsent(userId);
  } catch {
    return NextResponse.json(
      {
        ok: true,
        email,
        warning: "La cuenta se creó, pero no se pudo enviar el correo. Solicita un nuevo mensaje de confirmación.",
      },
      { status: 202 },
    );
  }

  return NextResponse.json({ ok: true, email });
}
