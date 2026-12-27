import Link from "next/link";
import { requirePetAccess } from "@/lib/petAccess";
import { PetVaccinesForm } from "@/components/PetVaccinesForm";

export default async function VacunasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { pet, canEdit } = await requirePetAccess(id);

  return (
    <div className="w-full max-w-xl">
      <p className="text-outlook font-semibold">{pet.folio}</p>
      <h1 className="text-2xl font-semibold break-words">Vacunas de {pet.name}</h1>
      {canEdit ? (
        <PetVaccinesForm petId={pet.id} vaccines={pet.vaccines} />
      ) : (
        <section className="card p-4 mt-4">
          <p className="text-sm whitespace-pre-wrap">{pet.vaccines}</p>
        </section>
      )}
      <Link href={`/mascotas/${pet.id}`} className="text-outlook text-sm mt-4 inline-block">
        Volver a la ficha
      </Link>
    </div>
  );
}
