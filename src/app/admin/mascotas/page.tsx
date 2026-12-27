import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AdminSpeciesFilter } from "@/components/AdminSpeciesFilter";
import { parseSpeciesFilter, sortPetsByOwnerThenRegistered } from "@/lib/adminPets";
import { formatSightingDateTime } from "@/lib/datetime";

export default async function AdminMascotasPage({
  searchParams,
}: {
  searchParams: Promise<{ especie?: string | string[] }>;
}) {
  await requireAdmin();
  const especie = parseSpeciesFilter((await searchParams).especie);
  const pets = sortPetsByOwnerThenRegistered(
    await prisma.pet.findMany({
      where: especie ? { species: especie } : {},
      include: { owner: { include: { profile: true } } },
    }),
  );

  return (
    <div className="w-full">
      <h1 className="text-2xl font-semibold">Padrón de mascotas</h1>
      <p className="text-sm text-ink-secondary mt-1">
        Ordenado por dueño y, dentro de cada dueño, del registro más reciente al más antiguo.
      </p>
      <div className="mt-4">
        <AdminSpeciesFilter value={especie} basePath="/admin/mascotas" />
      </div>
      {pets.length === 0 ? (
        <p className="text-sm text-ink-secondary mt-4">No hay mascotas con ese filtro.</p>
      ) : null}
      <div className="mt-4 grid gap-3 md:hidden">
        {pets.map((pet) => (
          <article key={pet.id} className="card p-4 text-sm space-y-1">
            {pet.status === "FALLECIDA" ? (
              <p className="font-semibold">{pet.folio}</p>
            ) : (
              <Link className="text-outlook font-semibold" href={`/mascotas/${pet.id}`}>
                {pet.folio}
              </Link>
            )}
            <h2 className="font-semibold break-words">{pet.name}</h2>
            <p>{pet.species === "PERRO" ? "Perro" : "Gato"}</p>
            <p className="break-words">Dueño: {pet.owner.fullName}</p>
            <p>Colonia: {pet.owner.profile?.colonia ?? "—"}</p>
            <p>Registro: {formatSightingDateTime(pet.createdAt)}</p>
            <p>Estado: {pet.status}</p>
          </article>
        ))}
      </div>
      <div className="card mt-4 table-wrap hidden md:block">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="bg-surface-soft text-left">
            <tr>
              <th className="p-2">Folio</th>
              <th className="p-2">Nombre</th>
              <th className="p-2">Especie</th>
              <th className="p-2">Dueño</th>
              <th className="p-2">Colonia</th>
              <th className="p-2">Registro</th>
              <th className="p-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {pets.map((pet) => (
              <tr key={pet.id} className="border-t border-line">
                <td className="p-2">
                  {pet.status === "FALLECIDA" ? (
                    pet.folio
                  ) : (
                    <Link className="text-outlook" href={`/mascotas/${pet.id}`}>
                      {pet.folio}
                    </Link>
                  )}
                </td>
                <td className="p-2">{pet.name}</td>
                <td className="p-2">{pet.species === "PERRO" ? "Perro" : "Gato"}</td>
                <td className="p-2">{pet.owner.fullName}</td>
                <td className="p-2">{pet.owner.profile?.colonia}</td>
                <td className="p-2">{formatSightingDateTime(pet.createdAt)}</td>
                <td className="p-2">{pet.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
