import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { MapboxMap } from "@/components/MapboxMap";

export default async function MapaMascotaPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: { owner: { include: { profile: true } } },
  });
  if (!pet?.owner.profile) notFound();
  if (pet.status === "FALLECIDA" && pet.ownerId !== user.id) notFound();
  if (pet.status !== "FALLECIDA" && user.role !== "ADMIN" && pet.ownerId !== user.id) notFound();
  if (pet.status === "FALLECIDA") redirect(`/mascotas/${pet.id}/carnet`);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Domicilio de {pet.name}</h1>
      <p className="text-ink-secondary mt-1">
        {pet.owner.profile.street} {pet.owner.profile.extNumber}, {pet.owner.profile.colonia}
      </p>
      <div className="mt-4">
        <MapboxMap
          size="lg"
          markers={[
            {
              lat: pet.owner.profile.lat,
              lng: pet.owner.profile.lng,
              label: "Domicilio del dueño",
            },
          ]}
        />
      </div>
    </div>
  );
}
