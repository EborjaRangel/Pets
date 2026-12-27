import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { PHOTO_SHOTS } from "@/lib/shots";
import { AngelPortrait } from "@/components/AngelPortrait";
import { PetFichaEditor } from "@/components/PetFichaEditor";
import { formatDateOnly } from "@/lib/datetime";

export default async function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: { photos: true, owner: { include: { profile: true } } },
  });
  if (!pet) notFound();
  const deceased = pet.status === "FALLECIDA";
  if (deceased && pet.ownerId !== user.id) notFound();
  if (!deceased && user.role !== "ADMIN" && pet.ownerId !== user.id) notFound();
  const canEdit = !deceased && pet.ownerId === user.id;
  const frontal = pet.photos.find((p) => p.shotType === "FRONTAL") ?? pet.photos[0];
  const collagePhotos = PHOTO_SHOTS.map((shot) => ({
    shot,
    photo: pet.photos.find((p) => p.shotType === shot.key),
  })).filter((item) => item.photo);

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
          {deceased ? null : (
            <>
              <Link className="btn-secondary" href={`/mascotas/${pet.id}/consultas`}>
                Consultas y tratamientos
              </Link>
              <Link className="btn-secondary" href={`/mascotas/${pet.id}/vacunas`}>
                Vacunas
              </Link>
            </>
          )}
          <Link className="btn-secondary" href={`/mascotas/${pet.id}/carnet`}>
            Carnet
          </Link>
          {deceased ? null : (
            <Link className="btn-primary" href={`/mascotas/${pet.id}/mapa`}>
              Mapa
            </Link>
          )}
        </div>
      </div>
      {deceased ? (
        <section className="card p-4 mt-6 text-center">
          {frontal ? <AngelPortrait src={frontal.filePath} alt={pet.name} size="lg" /> : null}
          <p className="mt-4 font-semibold">Nunca la olvidaremos.</p>
          <p className="mt-2 text-sm text-ink-secondary">
            Aquí guardaremos las fotos de tu mascota y solo tú puedes verlas.
          </p>
          {pet.deathDate ? (
            <p className="mt-3 text-sm">Fecha de fallecimiento: {formatDateOnly(pet.deathDate)}</p>
          ) : null}
          {pet.deathCause ? <p className="text-sm">Causa: {pet.deathCause}</p> : null}
        </section>
      ) : null}
      {canEdit ? (
        <>
          <PetFichaEditor
            pet={{
              id: pet.id,
              name: pet.name,
              species: pet.species,
              breed: pet.breed,
              sex: pet.sex,
              ageYears: pet.ageYears,
              color: pet.color,
              marks: pet.marks,
              sterilized: pet.sterilized,
              vaccines: pet.vaccines,
              microchip: pet.microchip,
              photos: pet.photos.map((photo) => ({ shotType: photo.shotType, filePath: photo.filePath })),
            }}
          />
          <section className="card p-4 mt-4">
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
        </>
      ) : (
        <>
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
          {deceased ? (
            <section className="card p-4 mt-6">
              <h2 className="font-semibold text-center">Collage de {pet.name}</h2>
              <p className="text-sm text-ink-secondary text-center mt-1">
                Fotos guardadas de tu mascota.
              </p>
              <div className="angel-collage mt-4">
                {collagePhotos.map(({ shot, photo }, index) => (
                  <figure key={shot.key} className={`angel-collage-item angel-collage-item-${index + 1}`}>
                    <AngelPortrait src={photo!.filePath} alt={shot.label} size={index === 0 ? "lg" : "md"} />
                    <figcaption className="text-xs mt-1 text-center">{shot.label}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : (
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
          )}
        </>
      )}
    </div>
  );
}
