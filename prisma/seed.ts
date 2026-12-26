import "dotenv/config";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { COLONIAS_COYOACAN } from "./colonias";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function placeholder(name: string, color: string) {
  const dir = path.join(process.cwd(), "public", "uploads", "seed");
  await mkdir(dir, { recursive: true });
  const file = `${name}.svg`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" fill="#ffffff" font-size="36" text-anchor="middle" font-family="Segoe UI">${name}</text></svg>`;
  await writeFile(path.join(dir, file), svg);
  return `/uploads/seed/${file}`;
}

async function main() {
  for (const colonia of COLONIAS_COYOACAN) {
    await prisma.coloniaCoyoacan.upsert({
      where: { postalCode_name: { postalCode: colonia.postalCode, name: colonia.name } },
      update: {},
      create: colonia,
    });
  }

  const adminPass = await bcrypt.hash("Admin123!", 10);
  const ownerPass = await bcrypt.hash("Dueno123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@coyoacan.gob.mx" },
    update: {
      passwordHash: adminPass,
      active: true,
      role: "ADMIN",
      voluntaryConsentAt: new Date(),
      firstName: "Administración",
      lastName: "Alcaldía",
      secondLastName: "Coyoacán",
      fullName: "Administración Alcaldía Coyoacán",
    },
    create: {
      firstName: "Administración",
      lastName: "Alcaldía",
      secondLastName: "Coyoacán",
      fullName: "Administración Alcaldía Coyoacán",
      email: "admin@coyoacan.gob.mx",
      passwordHash: adminPass,
      phone: "5554844500",
      role: "ADMIN",
      voluntaryConsentAt: new Date(),
    },
  });

  const owners = [
    {
      email: "ana@ejemplo.mx",
      firstName: "Ana",
      lastName: "Ramírez",
      secondLastName: "Soto",
      fullName: "Ana Ramírez Soto",
      birthDate: "1988-03-15",
      curp: "RASA880315MDFMNT09",
      phone: "5551112233",
      street: "Allende",
      extNumber: "12",
      colonia: "Villa Coyoacán",
      postalCode: "04000",
      lat: 19.3496,
      lng: -99.1624,
    },
    {
      email: "luis@ejemplo.mx",
      firstName: "Luis",
      lastName: "Ortega",
      secondLastName: "Díaz",
      fullName: "Luis Ortega Díaz",
      birthDate: "1985-11-02",
      curp: "OEDL851102HDFRZS01",
      phone: "5552223344",
      street: "Miguel Ángel de Quevedo",
      extNumber: "340",
      colonia: "Romero de Terreros",
      postalCode: "04310",
      lat: 19.3431,
      lng: -99.1712,
    },
    {
      email: "maria@ejemplo.mx",
      firstName: "María",
      lastName: "Hernández",
      secondLastName: "Ruiz",
      fullName: "María Hernández Ruiz",
      birthDate: "1992-07-21",
      curp: "HERM920721MDFRZR02",
      phone: "5553334455",
      street: "Canal de Miramontes",
      extNumber: "2100",
      colonia: "Los Girasoles",
      postalCode: "04920",
      lat: 19.3178,
      lng: -99.1255,
    },
  ];

  // Los Girasoles is not in catalog; use a valid colonia for María.
  owners[2].colonia = "Los Olivos";
  owners[2].postalCode = "04920";

  const createdOwners = [];
  for (const owner of owners) {
    const user = await prisma.user.upsert({
      where: { email: owner.email },
      update: {
        passwordHash: ownerPass,
        active: true,
        voluntaryConsentAt: new Date(),
        firstName: owner.firstName,
        lastName: owner.lastName,
        secondLastName: owner.secondLastName,
        fullName: owner.fullName,
        birthDate: new Date(`${owner.birthDate}T00:00:00Z`),
        curp: owner.curp,
      },
      create: {
        firstName: owner.firstName,
        lastName: owner.lastName,
        secondLastName: owner.secondLastName,
        fullName: owner.fullName,
        birthDate: new Date(`${owner.birthDate}T00:00:00Z`),
        curp: owner.curp,
        email: owner.email,
        passwordHash: ownerPass,
        phone: owner.phone,
        role: "DUENO",
        voluntaryConsentAt: new Date(),
      },
    });
    await prisma.ownerProfile.upsert({
      where: { userId: user.id },
      update: {
        street: owner.street,
        extNumber: owner.extNumber,
        colonia: owner.colonia,
        postalCode: owner.postalCode,
        lat: owner.lat,
        lng: owner.lng,
      },
      create: {
        userId: user.id,
        street: owner.street,
        extNumber: owner.extNumber,
        colonia: owner.colonia,
        postalCode: owner.postalCode,
        lat: owner.lat,
        lng: owner.lng,
      },
    });
    createdOwners.push(user);
  }

  const shots = ["FRONTAL", "LATERAL_IZQUIERDO", "LATERAL_DERECHO", "CUERPO_COMPLETO", "CON_TUTOR"] as const;
  const petsData = [
    { owner: createdOwners[0], folio: "COY-P-0001", name: "Canela", species: "PERRO" as const, breed: "Mestizo", sex: "HEMBRA" as const, color: "Miel", colorHex: "#8d6e63" },
    { owner: createdOwners[0], folio: "COY-G-0002", name: "Nube", species: "GATO" as const, breed: "Doméstico", sex: "MACHO" as const, color: "Blanco", colorHex: "#90a4ae" },
    { owner: createdOwners[1], folio: "COY-P-0003", name: "Bruno", species: "PERRO" as const, breed: "Labrador", sex: "MACHO" as const, color: "Negro", colorHex: "#455a64" },
    { owner: createdOwners[2], folio: "COY-G-0004", name: "Misha", species: "GATO" as const, breed: "Siamés", sex: "HEMBRA" as const, color: "Crema", colorHex: "#a1887f" },
  ];

  const pets = [];
  for (const item of petsData) {
    const pet = await prisma.pet.upsert({
      where: { folio: item.folio },
      update: { name: item.name, status: item.folio === "COY-P-0003" ? "EXTRAVIADA" : "ACTIVA" },
      create: {
        ownerId: item.owner.id,
        folio: item.folio,
        name: item.name,
        species: item.species,
        breed: item.breed,
        sex: item.sex,
        ageYears: 3,
        color: item.color,
        marks: "Sin señas particulares",
        sterilized: true,
        vaccines: "Rabia y cuadro básico vigente",
        status: item.folio === "COY-P-0003" ? "EXTRAVIADA" : "ACTIVA",
      },
    });
    for (const shot of shots) {
      const filePath = await placeholder(`${item.folio}-${shot}`, item.colorHex);
      await prisma.petPhoto.upsert({
        where: { petId_shotType: { petId: pet.id, shotType: shot } },
        update: { filePath },
        create: { petId: pet.id, shotType: shot, filePath },
      });
    }
    pets.push(pet);
  }

  const lostPet = pets.find((p) => p.folio === "COY-P-0003")!;
  const reporter = createdOwners[1];
  let alert = await prisma.lostAlert.findFirst({ where: { petId: lostPet.id, status: "ABIERTA" } });
  if (!alert) {
    alert = await prisma.lostAlert.create({
      data: {
        petId: lostPet.id,
        reporterId: reporter.id,
        description: "Se salió por la puerta de la cochera. Lleva collar rojo.",
        lat: 19.3418,
        lng: -99.1694,
        coloniaHint: "Romero de Terreros",
        status: "ABIERTA",
      },
    });
  }

  const sightingPhoto = await placeholder("avistamiento-bruno", "#0078D4");
  const existingSighting = await prisma.sighting.findFirst({ where: { alertId: alert.id } });
  if (!existingSighting) {
    await prisma.sighting.create({
      data: {
        alertId: alert.id,
        userId: createdOwners[0].id,
        photoPath: sightingPhoto,
        lat: 19.3442,
        lng: -99.1651,
        comment: "Vi un perro negro parecido cerca del centro de Coyoacán.",
      },
    });
  }

  const ownersToNotify = await prisma.user.findMany({ where: { role: "DUENO", active: true } });
  for (const user of ownersToNotify) {
    const exists = await prisma.notification.findFirst({
      where: { userId: user.id, alertId: alert.id },
    });
    if (!exists) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          alertId: alert.id,
          title: "Mascota extraviada en Coyoacán",
          body: "Bruno, perro labrador negro, se perdió en Romero de Terreros.",
        },
      });
    }
  }

  const existingUpdate = await prisma.alertUpdate.findFirst({ where: { alertId: alert.id } });
  if (!existingUpdate) {
    await prisma.alertUpdate.create({
      data: {
        alertId: alert.id,
        authorId: reporter.id,
        note: "Alerta publicada. Se solicita apoyo de la comunidad.",
      },
    });
  }

  console.log("Seed listo", { admin: admin.email, owners: createdOwners.map((o) => o.email) });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
