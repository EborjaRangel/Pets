import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePetAccess } from "@/lib/petAccess";
import { PetVaccinesForm } from "@/components/PetVaccinesForm";
import { vaccinesForSpecies } from "@/lib/vaccines";
import { formatDateOnly } from "@/lib/datetime";

export default async function VacunasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { pet, canEdit } = await requirePetAccess(id);
  if (pet.status === "FALLECIDA") redirect(`/mascotas/${pet.id}/carnet`);
  const records = await prisma.petVaccineRecord.findMany({
    where: { petId: pet.id },
    orderBy: [{ appliedDate: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="w-full max-w-xl">
      <p className="text-outlook font-semibold">{pet.folio}</p>
      <h1 className="text-2xl font-semibold break-words">Vacunas de {pet.name}</h1>
      {canEdit ? (
        <PetVaccinesForm petId={pet.id} species={pet.species} options={vaccinesForSpecies(pet.species)} />
      ) : null}
      <section className="mt-6">
        <h2 className="font-semibold">Historial</h2>
        <ul className="mt-3 space-y-3">
          {records.map((record) => (
            <li key={record.id} className="card p-4">
              <p className="font-semibold">{record.vaccine}</p>
              <p className="text-sm text-ink-secondary">Fecha de aplicación: {formatDateOnly(record.appliedDate)}</p>
            </li>
          ))}
        </ul>
        {records.length === 0 ? (
          <p className="text-sm text-ink-secondary mt-3">
            {pet.vaccines ? `Registro inicial: ${pet.vaccines}` : "Aún no hay vacunas registradas."}
          </p>
        ) : null}
      </section>
      <Link href={`/mascotas/${pet.id}`} className="text-outlook text-sm mt-4 inline-block">
        Volver a la ficha
      </Link>
    </div>
  );
}
