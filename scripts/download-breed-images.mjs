import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public/razas");
const UA = "FaceDogBreedCatalog/1.0 (municipal pet registry; educational use)";

const DOGS = {
  Affenpinscher: "Affenpinscher",
  Akita: "Akita (dog breed)",
  "Alaskan Malamute": "Alaskan Malamute",
  "American Staffordshire Terrier": "American Staffordshire Terrier",
  "Basset Hound": "Basset Hound",
  Beagle: "Beagle",
  "Bichón Frisé": "Bichon Frise",
  "Border Collie": "Border Collie",
  "Boston Terrier": "Boston Terrier",
  "Bouvier des Flandres": "Bouvier des Flandres",
  Boxer: "Boxer (dog)",
  "Boyero de Berna": "Bernese Mountain Dog",
  "Bull Terrier": "Bull Terrier",
  "Bulldog Francés": "French Bulldog",
  "Bulldog Inglés": "Bulldog",
  Bullmastiff: "Bullmastiff",
  Caniche: "Poodle",
  Chihuahua: "Chihuahua (dog breed)",
  "Chow Chow": "Chow Chow",
  "Cocker Spaniel": "Cocker Spaniel",
  Collie: "Rough Collie",
  Dálmata: "Dalmatian (dog)",
  Doberman: "Dobermann",
  "Dogo Argentino": "Dogo Argentino",
  "Fila Brasileiro": "Fila Brasileiro",
  "Fox Terrier": "Wire Fox Terrier",
  Galgo: "Spanish Galgo",
  "Golden Retriever": "Golden Retriever",
  "Gran Danés": "Great Dane",
  "Husky Siberiano": "Siberian Husky",
  "Jack Russell Terrier": "Jack Russell Terrier",
  "Labrador Retriever": "Labrador Retriever",
  Maltés: "Maltese dog",
  "Mastín Napolitano": "Neapolitan Mastiff",
  Mestizo: "Mongrel",
  "Pastor Alemán": "German Shepherd",
  "Pastor Australiano": "Australian Shepherd",
  "Pastor Belga": "Groenendael",
  Pekinés: "Pekingese",
  Pitbull: "American Pit Bull Terrier",
  Pomerania: "Pomeranian dog",
  Pug: "Pug",
  Rottweiler: "Rottweiler",
  "San Bernardo": "St. Bernard (dog)",
  Schnauzer: "Standard Schnauzer",
  "Shar Pei": "Shar Pei",
  "Shih Tzu": "Shih Tzu",
  "Staffordshire Bull Terrier": "Staffordshire Bull Terrier",
  Terranova: "Newfoundland dog",
  Weimaraner: "Weimaraner",
  "West Highland White Terrier": "West Highland White Terrier",
  Xoloitzcuintle: "Xoloitzcuintle",
  "Yorkshire Terrier": "Yorkshire Terrier",
};

const CATS = {
  Abisinio: "Abyssinian cat",
  "American Shorthair": "American Shorthair",
  "Angora Turco": "Turkish Angora",
  "Azul Ruso": "Russian Blue",
  Balinés: "Balinese cat",
  Bengalí: "Bengal cat",
  "Bobtail Japonés": "Japanese Bobtail",
  Bombay: "Bombay cat",
  "Bosque de Noruega": "Norwegian Forest cat",
  "Británico de Pelo Corto": "British Shorthair",
  Burmés: "Burmese cat",
  Cartujo: "Chartreux",
  "Cornish Rex": "Cornish Rex",
  "Devon Rex": "Devon Rex",
  "Doméstico de Pelo Corto": "Domestic short-haired cat",
  "Doméstico de Pelo Largo": "Domestic long-haired cat",
  "Egipcio Mau": "Egyptian Mau",
  Esfinge: "Sphynx cat",
  "Exótico de Pelo Corto": "Exotic Shorthair",
  Himalayo: "Himalayan cat",
  "Maine Coon": "Maine Coon",
  Manx: "Manx cat",
  Mestizo: "Domestic cat",
  Oriental: "Oriental Shorthair",
  Persa: "Persian cat",
  Ragdoll: "Ragdoll",
  "Sagrado de Birmania": "Birman",
  Savannah: "Savannah cat",
  "Scottish Fold": "Scottish Fold",
  Siamés: "Siamese cat",
  Siberiano: "Siberian cat",
  Somalí: "Somali cat",
  Tonquinés: "Tonkinese cat",
};

const DIRECT = {
  Akita: {
    title: "Akita",
    url: "https://images.dog.ceo/breeds/akita/512px-akita_inu.jpg",
  },
  "Pastor Belga": {
    title: "Groenendael",
    url: "https://images.dog.ceo/breeds/groenendael/n02105056_1050.jpg",
  },
  "Doméstico de Pelo Corto": {
    title: "Domestic short-haired cat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Fat_Brown_Tabby_Cat.jpg/500px-Fat_Brown_Tabby_Cat.jpg",
  },
  "Doméstico de Pelo Largo": {
    title: "Domestic long-haired cat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Red_tabby_DLH_cat_in_snow.jpg/500px-Red_tabby_DLH_cat_in_snow.jpg",
  },
  Siamés: {
    title: "Siamese cat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Siamese_Cat_Female.jpg/500px-Siamese_Cat_Female.jpg",
  },
};

const CAT_MESTIZO = {
  title: "Domestic cat",
  url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Cat_November_2010-1a.jpg/500px-Cat_November_2010-1a.jpg",
};

const FALLBACKS = {
  "Chihuahua (dog breed)": ["Chihuahua (dog)", "Chihuahua"],
  Mongrel: ["Mixed-breed dog", "Mutt"],
  "Domestic cat": ["Cat", "Domestic short-haired cat"],
  "Cocker Spaniel": ["English Cocker Spaniel", "American Cocker Spaniel"],
  Schnauzer: ["Standard Schnauzer", "Miniature Schnauzer"],
  Groenendael: ["Belgian Shepherd Dog (Groenendael)", "Belgian Shepherd"],
  "Standard Schnauzer": ["Schnauzer", "Miniature Schnauzer"],
  "Spanish Galgo": ["Galgo Español", "Greyhound"],
  "Fox Terrier": ["Wire Fox Terrier"],
};

function slug(name) {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function wikiJson(url) {
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`Wikipedia ${res.status}`);
    }
    const wait = attempt * 3000;
    console.log(`wiki retry ${attempt} after ${wait}ms`);
    await new Promise((r) => setTimeout(r, wait));
  }
  throw new Error("Wikipedia failed");
}

async function wikiThumbs(titles) {
  const found = new Map();
  for (let i = 0; i < titles.length; i += 20) {
    const chunk = titles.slice(i, i + 20);
    const url = new URL("https://en.wikipedia.org/w/api.php");
    url.searchParams.set("action", "query");
    url.searchParams.set("titles", chunk.join("|"));
    url.searchParams.set("prop", "pageimages");
    url.searchParams.set("pithumbsize", "640");
    url.searchParams.set("format", "json");
    url.searchParams.set("redirects", "1");
    url.searchParams.set("origin", "*");
    const data = await wikiJson(url);
    const redirects = new Map((data.query?.redirects ?? []).map((item) => [item.from, item.to]));
    const normalized = new Map((data.query?.normalized ?? []).map((item) => [item.from, item.to]));
    const pages = Object.values(data.query?.pages ?? {});
    for (const requested of chunk) {
      const resolved = redirects.get(normalized.get(requested) ?? requested) ?? normalized.get(requested) ?? requested;
      const page = pages.find((item) => item.title === resolved || item.title === requested);
      if (page?.thumbnail?.source) found.set(requested, { title: page.title, thumb: page.thumbnail.source });
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
  return found;
}

async function resolveThumb(title, cache) {
  const titles = [title, ...(FALLBACKS[title] ?? [])];
  for (const candidate of titles) {
    const hit = cache.get(candidate);
    if (hit) return hit;
  }
  return null;
}

async function download(url) {
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`Download ${res.status} ${url}`);
    }
    const wait = attempt * 2500;
    console.log(`retry ${attempt} after ${wait}ms`);
    await new Promise((r) => setTimeout(r, wait));
  }
  throw new Error(`Download failed ${url}`);
}

async function saveBreed(folder, breed, title, grayscale, cache) {
  const direct = folder === "gatos" && breed === "Mestizo" ? CAT_MESTIZO : DIRECT[breed];
  const found = direct
    ? { title: direct.title, thumb: direct.url }
    : await resolveThumb(title, cache);
  if (!found) throw new Error(`No image for ${breed} (${title})`);
  const raw = await download(found.thumb);
  let pipeline = sharp(raw).rotate().resize(320, 320, {
    fit: "contain",
    background: { r: 245, g: 245, b: 245 },
  });
  if (grayscale) pipeline = pipeline.grayscale();
  const out = path.join(ROOT, folder, `${slug(breed)}.jpg`);
  await pipeline.jpeg({ quality: 78, mozjpeg: true }).toFile(out);
  return { breed, file: `/razas/${folder}/${slug(breed)}.jpg`, wiki: found.title, source: found.thumb };
}

async function runGroup(folder, map, cache) {
  await mkdir(path.join(ROOT, folder), { recursive: true });
  const credits = [];
  for (const [breed, title] of Object.entries(map)) {
    const grayscale = breed === "Mestizo";
    const out = path.join(ROOT, folder, `${slug(breed)}.jpg`);
    process.stdout.write(`${folder}/${breed}... `);
    try {
      await access(out);
      credits.push({ breed, file: `/razas/${folder}/${slug(breed)}.jpg`, wiki: title, source: "cached" });
      console.log("cached");
      continue;
    } catch {
      // Download missing breed image.
    }
    const item = await saveBreed(folder, breed, title, grayscale, cache);
    credits.push(item);
    console.log("ok");
    await new Promise((r) => setTimeout(r, 900));
  }
  return credits;
}

const allTitles = [
  ...Object.values(DOGS),
  ...Object.values(CATS),
  ...Object.values(FALLBACKS).flat(),
];
const cache = await wikiThumbs([...new Set(allTitles)]);
const dogs = await runGroup("perros", DOGS, cache);
const cats = await runGroup("gatos", CATS, cache);
await writeFile(
  path.join(ROOT, "credits.json"),
  JSON.stringify({ dogs, cats }, null, 2),
  "utf8",
);
console.log(`Saved ${dogs.length} dog images and ${cats.length} cat images`);
