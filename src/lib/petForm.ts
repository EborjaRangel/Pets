import { isValidBreed } from "@/lib/breeds";

export type PetFormFields = {
  name: string;
  species: "PERRO" | "GATO";
  breed: string;
  sex: "MACHO" | "HEMBRA";
  ageYears: number;
  color: string;
  marks: string;
  sterilized: boolean;
  vaccines: string;
  microchip: string | null;
};

export function parsePetForm(form: FormData): { data?: PetFormFields; error?: string } {
  const species = String(form.get("species") ?? "");
  if (species !== "PERRO" && species !== "GATO") {
    return { error: "Solo se registran perros y gatos." };
  }

  const breed = String(form.get("breed") ?? "").trim();
  if (!isValidBreed(species, breed)) {
    return { error: "Selecciona una raza de la lista." };
  }

  const name = String(form.get("name") ?? "").trim();
  const color = String(form.get("color") ?? "").trim();
  const marks = String(form.get("marks") ?? "").trim();
  const vaccines = String(form.get("vaccines") ?? "").trim();
  const ageYears = Number(form.get("ageYears") ?? "");

  if (!name) return { error: "El nombre es obligatorio." };
  if (!color) return { error: "El color es obligatorio." };
  if (!marks) return { error: "Las señas son obligatorias." };
  if (!vaccines) return { error: "Indica las vacunas." };
  if (!Number.isFinite(ageYears) || ageYears < 0 || ageYears > 30) {
    return { error: "Revisa la edad." };
  }

  return {
    data: {
      name,
      species,
      breed,
      sex: String(form.get("sex") ?? "MACHO") === "HEMBRA" ? "HEMBRA" : "MACHO",
      ageYears: Math.round(ageYears),
      color,
      marks,
      sterilized: String(form.get("sterilized") ?? "") === "true",
      vaccines,
      microchip: String(form.get("microchip") ?? "").trim() || null,
    },
  };
}
