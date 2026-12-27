export const DOG_VACCINES = [
  "Rabia",
  "Moquillo",
  "Parvovirus",
  "Hepatitis canina",
  "Parainfluenza",
  "Leptospirosis",
  "Coronavirus canino",
  "Bordetella",
  "Giardia",
  "Quíntuple",
  "Séxtuple",
] as const;

export const CAT_VACCINES = [
  "Rabia",
  "Panleucopenia felina",
  "Rinotraqueitis viral felina",
  "Calicivirus felino",
  "Triple felina",
  "Leucemia felina",
  "Clamidiasis felina",
  "Bordetella",
  "Peritonitis infecciosa felina",
] as const;

export function vaccinesForSpecies(species: "PERRO" | "GATO") {
  return species === "PERRO" ? DOG_VACCINES : CAT_VACCINES;
}
