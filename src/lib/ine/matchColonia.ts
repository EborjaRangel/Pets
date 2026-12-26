export type ColoniaOption = { postalCode: string; name: string };

function foldColonia(name: string) {
  return name
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^COL(?:ONIA)?\.?\s+/, "")
    .replace(/[^A-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchColonia(
  colonias: ColoniaOption[],
  coloniaText: string,
  postalCode: string,
): ColoniaOption | null {
  const folded = foldColonia(coloniaText);
  const scored = colonias
    .map((colonia) => {
      const name = foldColonia(colonia.name);
      let score = 0;
      if (folded && name === folded) score += 10;
      else if (folded && (name.includes(folded) || folded.includes(name))) score += 6;
      if (postalCode && colonia.postalCode === postalCode) score += 4;
      return { colonia, score };
    })
    .filter((item) => item.score >= 6)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) return null;
  if (scored.length === 1 || scored[0].score > scored[1].score) return scored[0].colonia;
  if (postalCode) {
    const sameCp = scored.filter((item) => item.colonia.postalCode === postalCode);
    if (sameCp.length === 1) return sameCp[0].colonia;
  }
  return scored[0].score >= 10 ? scored[0].colonia : null;
}
