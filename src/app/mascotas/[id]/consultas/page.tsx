import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePetAccess } from "@/lib/petAccess";
import { PetCareForm } from "@/components/PetCareForm";
import { formatDateOnly } from "@/lib/datetime";

export default async function ConsultasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { pet, canEdit } = await requirePetAccess(id);
  const records = await prisma.petCareRecord.findMany({
    where: { petId: pet.id },
    orderBy: [{ careDate: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="w-full max-w-xl">
      <p className="text-outlook font-semibold">{pet.folio}</p>
      <h1 className="text-2xl font-semibold break-words">Consultas y tratamientos de {pet.name}</h1>
      {canEdit ? <PetCareForm petId={pet.id} /> : null}
      <section className="mt-6">
        <h2 className="font-semibold">Historial</h2>
        <ul className="mt-3 space-y-3">
          {records.map((record) => (
            <li key={record.id} className="card p-4">
              <p className="font-semibold">{record.kind === "CONSULTA" ? "Consulta" : "Tratamiento"}</p>
              <p className="text-sm text-ink-secondary">{formatDateOnly(record.careDate)}</p>
              <p className="text-sm mt-2 whitespace-pre-wrap">{record.description}</p>
            </li>
          ))}
        </ul>
        {records.length === 0 ? (
          <p className="text-sm text-ink-secondary mt-3">Aún no hay consultas ni tratamientos.</p>
        ) : null}
      </section>
      <Link href={`/mascotas/${pet.id}`} className="text-outlook text-sm mt-4 inline-block">
        Volver a la ficha
      </Link>
    </div>
  );
}
