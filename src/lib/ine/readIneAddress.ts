import { alignIneBuffer, cropIneZones, orientationTurns, prepareIneInput } from "./alignServer";
import { detectIneVersion } from "./detectIneVersion";
import { templateFor } from "./ineTemplates";
import { recognizeIneCrops } from "./ocrCrops";
import {
  EMPTY_INE_ADDRESS,
  mergeAddress,
  parseBirthDateFromIne,
  parseIneAddress,
  type IneAddress,
} from "./parseAddress";
import { hasVisionOcr } from "./visionIne";

const ADDRESS_PROMPT = `Lee solo el domicilio y la fecha de nacimiento del frente de una credencial INE de Mexico.
Responde unicamente un JSON valido, sin markdown:

{"fechaNacimiento":"","calle":"","numeroExterior":"","colonia":"","codigoPostal":""}

Reglas:
- fechaNacimiento: AAAA-MM-DD. Si solo ves DD/MM/AAAA, conviertela.
- calle: nombre de la calle, sin numero.
- numeroExterior: numero exterior. Si no hay, usa "".
- colonia: nombre de la colonia, sin la palabra COL.
- codigoPostal: 5 digitos.
- Si un dato no se ve, usa "".`;

function cleanText(value: unknown) {
  return String(value ?? "")
    .toUpperCase()
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

function parseJsonObject(text: string): unknown {
  const trimmed = text.trim().replace(/^```json\s*|```$/g, "").trim();
  return JSON.parse(trimmed) as unknown;
}

async function toVisionJpeg(input: Buffer): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const image = sharp(input).rotate();
  const meta = await image.metadata();
  const width = meta.width ?? 0;
  const longest = Math.max(width, meta.height ?? 0);
  const resized =
    longest > 1600
      ? image.resize({ width: Math.round(width * (1600 / longest)), withoutEnlargement: true })
      : image;
  return resized.jpeg({ quality: 85 }).toBuffer();
}

function asAddress(raw: unknown): IneAddress {
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const fecha = String(data.fechaNacimiento ?? "").trim();
  const fechaIso = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : parseBirthDateFromIne(fecha);
  const domicilioText = [
    "DOMICILIO",
    `${cleanText(data.calle)} ${cleanText(data.numeroExterior)}`.trim(),
    data.colonia ? `COL ${cleanText(data.colonia)}` : "",
    cleanText(data.codigoPostal),
  ]
    .filter(Boolean)
    .join("\n");
  const parsed = parseIneAddress(domicilioText);
  return {
    ...parsed,
    fechaNacimiento: fechaIso || parsed.fechaNacimiento,
  };
}

async function readAddressWithGemini(input: Buffer): Promise<IneAddress> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY");
  const jpeg = await toVisionJpeg(input);
  const models = ["gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
  let lastError = "Gemini no devolvio domicilio";

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: ADDRESS_PROMPT },
                  { inline_data: { mime_type: "image/jpeg", data: jpeg.toString("base64") } },
                ],
              },
            ],
            generationConfig: {
              temperature: 0,
              responseMimeType: "application/json",
            },
          }),
        },
      );
      const payload = (await response.json()) as {
        error?: { message?: string };
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? `Gemini ${response.status}`);
      }
      const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
      if (!text.trim()) throw new Error("Gemini no devolvio domicilio");
      return asAddress(parseJsonObject(text));
    } catch (error) {
      lastError = error instanceof Error ? error.message : "error";
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error(lastError);
}

async function readAddressWithTesseract(input: Buffer): Promise<IneAddress> {
  const prepared = await prepareIneInput(input);
  const turns = await orientationTurns(prepared);
  const aligned = await alignIneBuffer(prepared, turns[0] ?? 0);
  const version = await detectIneVersion(aligned);
  const template = templateFor(version);
  const crops = await cropIneZones(aligned, template);
  const text = await recognizeIneCrops({
    names: [],
    curps: [],
    claves: [],
    secciones: [],
    domicilios: crops.domicilios,
  });
  const domicilioText = text.includes("===DOMICILIO===")
    ? text.slice(text.indexOf("===DOMICILIO==="))
    : text;
  return mergeAddress(parseIneAddress(domicilioText), parseIneAddress(text));
}

export async function readIneAddress(input: Buffer): Promise<IneAddress> {
  if (hasVisionOcr() && process.env.GEMINI_API_KEY) {
    try {
      const vision = await readAddressWithGemini(input);
      if (vision.calle || vision.colonia || vision.codigoPostal) return vision;
    } catch (error) {
      console.log("Pets INE address vision fallback", error instanceof Error ? error.message : "error");
    }
  }

  try {
    return await readAddressWithTesseract(input);
  } catch {
    return EMPTY_INE_ADDRESS;
  }
}
