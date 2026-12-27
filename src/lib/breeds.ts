export type PetSpecies = "PERRO" | "GATO";

function alphabetical(breeds: string[]) {
  return [...breeds].sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
}

export const DOG_BREEDS = alphabetical([
  "Affenpinscher",
  "Akita",
  "Alaskan Malamute",
  "American Staffordshire Terrier",
  "Basset Hound",
  "Beagle",
  "Bichón Frisé",
  "Border Collie",
  "Boston Terrier",
  "Bouvier des Flandres",
  "Boxer",
  "Boyero de Berna",
  "Bull Terrier",
  "Bulldog Francés",
  "Bulldog Inglés",
  "Bullmastiff",
  "Caniche",
  "Chihuahua",
  "Chow Chow",
  "Cocker Spaniel",
  "Collie",
  "Dálmata",
  "Doberman",
  "Dogo Argentino",
  "Fila Brasileiro",
  "Fox Terrier",
  "Galgo",
  "Golden Retriever",
  "Gran Danés",
  "Husky Siberiano",
  "Jack Russell Terrier",
  "Labrador Retriever",
  "Maltés",
  "Mastín Napolitano",
  "Mestizo",
  "Pastor Alemán",
  "Pastor Australiano",
  "Pastor Belga",
  "Pekinés",
  "Pitbull",
  "Pomerania",
  "Pug",
  "Rottweiler",
  "San Bernardo",
  "Schnauzer",
  "Shar Pei",
  "Shih Tzu",
  "Staffordshire Bull Terrier",
  "Terranova",
  "Weimaraner",
  "West Highland White Terrier",
  "Xoloitzcuintle",
  "Yorkshire Terrier",
]);

export const CAT_BREEDS = alphabetical([
  "Abisinio",
  "American Shorthair",
  "Angora Turco",
  "Azul Ruso",
  "Balinés",
  "Bengalí",
  "Bobtail Japonés",
  "Bombay",
  "Bosque de Noruega",
  "Británico de Pelo Corto",
  "Burmés",
  "Cartujo",
  "Cornish Rex",
  "Devon Rex",
  "Doméstico de Pelo Corto",
  "Doméstico de Pelo Largo",
  "Egipcio Mau",
  "Esfinge",
  "Exótico de Pelo Corto",
  "Himalayo",
  "Maine Coon",
  "Manx",
  "Mestizo",
  "Oriental",
  "Persa",
  "Ragdoll",
  "Sagrado de Birmania",
  "Savannah",
  "Scottish Fold",
  "Siamés",
  "Siberiano",
  "Somalí",
  "Tonquinés",
]);

export function breedsForSpecies(species: string) {
  return species === "GATO" ? CAT_BREEDS : DOG_BREEDS;
}

export function isValidBreed(species: string, breed: string) {
  return breedsForSpecies(species).includes(breed);
}

export function breedImageSlug(breed: string) {
  return breed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function breedImageSrc(species: string, breed: string) {
  if (!isValidBreed(species, breed)) return null;
  const folder = species === "GATO" ? "gatos" : "perros";
  return `/razas/${folder}/${breedImageSlug(breed)}.jpg`;
}
