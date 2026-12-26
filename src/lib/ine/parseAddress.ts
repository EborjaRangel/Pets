export type IneAddress = {
  calle: string;
  numeroExterior: string;
  colonia: string;
  codigoPostal: string;
  domicilio: string;
  fechaNacimiento: string;
};

export const EMPTY_INE_ADDRESS: IneAddress = {
  calle: "",
  numeroExterior: "",
  colonia: "",
  codigoPostal: "",
  domicilio: "",
  fechaNacimiento: "",
};

function fold(text: string) {
  return text
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function linesOf(raw: string) {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => Boolean(line) && !/^={3,}.+={3,}$/.test(line));
}

function isStopLine(line: string) {
  return /\b(CURP|CLAVE DE ELECTOR|CLAVE DE ELECT|SEXO|SECCION|VIGENCIA|ANO DE REGISTRO)\b/.test(fold(line));
}

function domicilioBlock(raw: string) {
  const lines = linesOf(raw);
  const start = lines.findIndex((line) => /D[O0]MICILI[O0]/.test(fold(line)));
  const slice = start >= 0 ? lines.slice(start, start + 8) : lines;
  const end = slice.findIndex((line, index) => index > 0 && isStopLine(line));
  return end > 0 ? slice.slice(0, end) : slice;
}

function extractPostalCode(text: string) {
  const coyoacan = text.match(/\b(04\d{3})\b/);
  if (coyoacan) return coyoacan[1];
  const any = text.match(/\b(\d{5})\b/);
  return any?.[1] ?? "";
}

function extractColonia(block: string[]) {
  for (const line of block) {
    const folded = fold(line);
    const labeled = folded.match(/\bCOL(?:ONIA)?\.?\s+(.+)/);
    if (!labeled) continue;
    return labeled[1]
      .replace(/\bC\.?P\.?\b.*$/, "")
      .replace(/\b\d{5}\b.*$/, "")
      .replace(/,.*$/, "")
      .replace(/\s+(CDMX|CIUDAD DE MEXICO|DISTRITO FEDERAL|D F)$/, "")
      .trim();
  }
  return "";
}

function extractStreetLine(block: string[]) {
  for (const line of block) {
    const folded = fold(line);
    if (/^D[O0]MICILI[O0]$/.test(folded)) continue;
    if (/^COL(?:ONIA)?\b/.test(folded)) continue;
    if (/\bC\.?P\.?\b/.test(folded) || /^04\d{3}\b/.test(folded) || /^\d{5}\b/.test(folded)) continue;
    if (isStopLine(line)) continue;
    if (/^={3,}/.test(line) || /NOMBRE|APELLIDO|INSTITUTO|ELECTORAL/.test(folded)) continue;
    const cleaned = line.replace(/^DOMICILIO\s*/i, "").trim();
    if (cleaned.length >= 3) return cleaned;
  }
  return "";
}

function splitStreet(streetLine: string) {
  const folded = fold(streetLine).replace(
    /^(C|CALLE|AV|AVENIDA|ANDADOR|PRIVADA|CDA|CERRADA|BLVD|BOULEVARD|CALZ|CALZADA)\.?\s+/,
    "",
  );
  const match = folded.match(
    /^(.*?)(?:\s+|,\s*)(S\/N|SN|\d+[A-Z]?(?:\s*(?:INT|INTERIOR|DEPTO|DPTO|EDIF|EDIFICIO)\.?\s*[A-Z0-9]+)?)$/,
  );
  if (!match) {
    return { calle: folded, numeroExterior: "" };
  }
  return {
    calle: match[1].trim(),
    numeroExterior: match[2].replace(/^SN$/, "S/N"),
  };
}

export function parseBirthDateFromIne(raw: string) {
  const labeled = fold(raw).match(
    /FECHA\s+DE\s+NACIMIENTO\s+(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})/,
  );
  const generic = labeled ?? fold(raw).match(/\b(\d{2})[\/\-.](\d{2})[\/\-.]((?:19|20)\d{2})\b/);
  if (!generic) return "";
  const iso = `${generic[3]}-${generic[2]}-${generic[1]}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return "";
  return iso;
}

export function parseIneAddress(raw: string): IneAddress {
  const block = domicilioBlock(raw);
  const joined = block.join(" ");
  const streetLine = extractStreetLine(block);
  const split = splitStreet(streetLine);
  const colonia = extractColonia(block);
  const codigoPostal = extractPostalCode(joined) || extractPostalCode(raw);
  const domicilio = [streetLine, colonia ? `COL ${colonia}` : "", codigoPostal]
    .filter(Boolean)
    .join(", ");

  return {
    calle: split.calle,
    numeroExterior: split.numeroExterior,
    colonia,
    codigoPostal,
    domicilio,
    fechaNacimiento: parseBirthDateFromIne(raw),
  };
}

export function mergeAddress(primary: IneAddress, extra: IneAddress): IneAddress {
  const pick = (preferred: string, fallback: string) => (preferred.trim() ? preferred : fallback);
  return {
    calle: pick(primary.calle, extra.calle),
    numeroExterior: pick(primary.numeroExterior, extra.numeroExterior),
    colonia: pick(primary.colonia, extra.colonia),
    codigoPostal: pick(primary.codigoPostal, extra.codigoPostal),
    domicilio: pick(primary.domicilio, extra.domicilio),
    fechaNacimiento: pick(primary.fechaNacimiento, extra.fechaNacimiento),
  };
}
