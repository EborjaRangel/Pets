import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { PHOTO_SHOTS } from "@/lib/shots";

export default async function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: { photos: true, owner: { include: { profile: true } } },
  });
  if (!pet) notFound();
  if (user.role !== "ADMIN" && pet.ownerId !== user.id) notFound();

  return (
    <div className="w-full max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div className="min-w-0">
          <p className="text-outlook font-semibold">{pet.folio}</p>
          <h1 className="text-2xl sm:text-3xl font-semibold break-words">{pet.name}</h1>
          <p className="text-ink-secondary">
            {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.breed} · {pet.status}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Link className="btn-secondary" href={`/mascotas/${pet.id}/carnet`}>
            Carnet
          </Link>
          <Link className="btn-primary" href={`/mascotas/${pet.id}/mapa`}>
            Mapa
          </Link>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <section className="card p-4">
          <h2 className="font-semibold">Datos de la mascota</h2>
          <dl className="mt-3 text-sm space-y-1">
            <div>Sexo: {pet.sex === "MACHO" ? "Macho" : "Hembra"}</div>
            <div>
              Edad: {pet.ageYears} {pet.ageYears === 1 ? "año" : "años"}
            </div>
            <div>Color: {pet.color}</div>
            <div>Señas: {pet.marks}</div>
            <div>Esterilizado: {pet.sterilized ? "Sí" : "No"}</div>
            <div>Vacunas: {pet.vaccines}</div>
            <div>Microchip: {pet.microchip || "No registrado"}</div>
          </dl>
        </section>
        <section className="card p-4">
          <h2 className="font-semibold">Dueño</h2>
          <dl className="mt-3 text-sm space-y-1">
            <div>{pet.owner.fullName}</div>
            <div>Teléfono: {pet.owner.phone}</div>
            <div className="break-words">
              {pet.owner.profile?.street} {pet.owner.profile?.extNumber}, {pet.owner.profile?.colonia}, CP{" "}
              {pet.owner.profile?.postalCode}
            </div>
          </dl>
        </section>
      </div>
      <section className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
        {PHOTO_SHOTS.map((shot) => {
          const photo = pet.photos.find((p) => p.shotType === shot.key);
          return (
            <figure key={shot.key} className="card p-2">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.filePath} alt={shot.label} className="w-full h-28 object-cover" />
              ) : null}
              <figcaption className="text-xs mt-1">{shot.label}</figcaption>
            </figure>
          );
        })}
      </section>
    </div>
  );
}
