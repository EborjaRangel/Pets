import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function requirePetAccess(petId: string) {
  const user = await requireUser();
  const pet = await prisma.pet.findUnique({
    where: { id: petId },
    include: { photos: true, owner: { include: { profile: true } } },
  });
  if (!pet) notFound();
  if (pet.status === "FALLECIDA" && pet.ownerId !== user.id) notFound();
  if (pet.status !== "FALLECIDA" && user.role !== "ADMIN" && pet.ownerId !== user.id) notFound();
  return { user, pet, canEdit: pet.ownerId === user.id && pet.status !== "FALLECIDA" };
}
