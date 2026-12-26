import { birthDateFromCurp, isAdultBirthDate, isValidCurp, normalizeCurp } from "@/lib/curp";

const TO_DIGIT: Record<string, string> = {
  O: "0",
  Q: "0",
  D: "0",
  I: "1",
  L: "1",
  Z: "2",
  S: "5",
  G: "6",
  B: "8",
};

function withHomoclaveDigit(curp: string) {
  const chars = curp.split("");
  const current = chars[16] ?? "";
  if (/\d/.test(current)) return curp;
  chars[16] = TO_DIGIT[current] ?? current;
  return chars.join("");
}

export function repairCurp(raw: string, birthDateHint = "") {
  const curp = normalizeCurp(raw);
  if (curp.length !== 18) return "";

  if (birthDateHint) {
    const year = Number(birthDateHint.slice(0, 4));
    if (year > 0 && year < 2000) {
      const repaired = withHomoclaveDigit(curp);
      if (isValidCurp(repaired) && birthDateFromCurp(repaired) === birthDateHint) {
        return repaired;
      }
    }
  }

  if (isValidCurp(curp)) {
    const birthDate = birthDateFromCurp(curp);
    if (birthDate && isAdultBirthDate(birthDate)) return curp;
  }

  const repaired = withHomoclaveDigit(curp);
  const repairedDate = isValidCurp(repaired) ? birthDateFromCurp(repaired) : null;
  if (repairedDate && isAdultBirthDate(repairedDate)) return repaired;
  return isValidCurp(curp) ? curp : "";
}
