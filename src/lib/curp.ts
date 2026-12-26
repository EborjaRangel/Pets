export const CURP_REGEX = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/;

export function normalizeCurp(value: string) {
  return value.trim().toUpperCase();
}

export function isValidCurp(value: string) {
  return CURP_REGEX.test(normalizeCurp(value));
}

export function birthDateFromCurp(curp: string) {
  const normalized = normalizeCurp(curp);
  if (!CURP_REGEX.test(normalized)) return null;

  const yy = Number(normalized.slice(4, 6));
  const mm = normalized.slice(6, 8);
  const dd = normalized.slice(8, 10);
  const century = /\d/.test(normalized[16] ?? "") ? 1900 : 2000;
  const iso = `${century + yy}-${mm}-${dd}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== iso) return null;
  return iso;
}

export function isAdultBirthDate(isoDate: string, today = new Date()) {
  const birth = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(birth.getTime())) return false;
  const adult = new Date(Date.UTC(today.getUTCFullYear() - 18, today.getUTCMonth(), today.getUTCDate()));
  return birth <= adult;
}
