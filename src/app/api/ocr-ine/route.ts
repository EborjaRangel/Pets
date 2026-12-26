import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { birthDateFromCurp, isAdultBirthDate, isValidCurp } from "@/lib/curp";
import { extractValidCurp } from "@/lib/ine/curp";
import { matchColonia } from "@/lib/ine/matchColonia";
import { readInePhoto } from "@/lib/ine/readInePhoto";
import { repairCurp } from "@/lib/ine/repairCurp";

export const runtime = "nodejs";
export const maxDuration = 90;

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

function titleCase(value: string) {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      if (["de", "del", "la", "las", "los", "y"].includes(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("ine");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Toma o elige una foto del frente de tu INE." }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "La foto de la INE no debe pesar más de 10 MB." }, { status: 400 });
    }
    const fileType = file.type.toLowerCase();
    if (fileType && fileType !== "application/octet-stream" && !ACCEPTED_TYPES.has(fileType)) {
      return NextResponse.json({ error: "Usa una foto JPG, PNG o WEBP de la INE." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await readInePhoto(buffer);
    if (!result.foundData) {
      return NextResponse.json(
        { error: "No se pudieron leer los datos de la INE. Usa otra foto de frente, con buena luz." },
        { status: 422 },
      );
    }

    const extractedCurp = extractValidCurp(result.fields.curp, result.fields.apellidoPaterno) || result.fields.curp;
    const curp = isValidCurp(extractedCurp)
      ? extractedCurp
      : repairCurp(extractedCurp, result.address.fechaNacimiento);
    const curpBirthDate = curp ? birthDateFromCurp(curp) : null;
    const birthDate =
      (curpBirthDate && isAdultBirthDate(curpBirthDate) ? curpBirthDate : "") || result.address.fechaNacimiento;
    const colonias = await prisma.coloniaCoyoacan.findMany({
      select: { postalCode: true, name: true },
    });
    const matched = matchColonia(colonias, result.address.colonia, result.address.codigoPostal);

    const payload = {
      firstName: titleCase(result.fields.nombre),
      lastName: titleCase(result.fields.apellidoPaterno),
      secondLastName: titleCase(result.fields.apellidoMaterno),
      curp,
      birthDate: birthDate ?? "",
      street: /[A-ZÁÉÍÓÚÜÑ]{2,}/i.test(result.address.calle) ? titleCase(result.address.calle) : "",
      extNumber: result.address.numeroExterior,
      colonia: matched?.name ?? titleCase(result.address.colonia),
      postalCode: matched?.postalCode ?? (/^04\d{3}$/.test(result.address.codigoPostal) ? result.address.codigoPostal : ""),
      coloniaKey: matched ? `${matched.postalCode}||${matched.name}` : "",
    };

    const missing = [
      !payload.firstName && "nombre",
      !payload.lastName && "primer apellido",
      !payload.curp && "CURP",
      !payload.birthDate && "fecha de nacimiento",
      !payload.street && "calle",
      !payload.coloniaKey && "colonia",
    ].filter(Boolean);

    return NextResponse.json({
      ...payload,
      warning: missing.length
        ? `Se leyeron algunos datos de la INE. Completa: ${missing.join(", ")}.`
        : "Datos de la INE cargados. Revísalos antes de crear la cuenta.",
    });
  } catch {
    return NextResponse.json({ error: "No se pudo leer la INE." }, { status: 500 });
  }
}
