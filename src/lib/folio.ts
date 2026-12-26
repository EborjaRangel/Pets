export function buildFolio(species: "PERRO" | "GATO") {
  const prefix = species === "PERRO" ? "COY-P" : "COY-G";
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(Math.random() * 90 + 10);
  return `${prefix}-${stamp}${rand}`;
}
