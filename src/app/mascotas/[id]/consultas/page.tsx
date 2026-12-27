import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePetAccess } from "@/lib/petAccess";
import { PetCareForm } from "@/components/PetCareForm";
import { formatDateOnly } from "@/lib/datetime";

export default async function ConsultasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { pet, canEdit } = await requirePetAccess(id);
  if (pet.status === "FALLECIDA") redirect(`/mascotas/${pet.id}/carnet`);
  const records = await prisma.petCareRecord.findMany({
    where: { petId: pet.id },
    orderBy: [{ careDate: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="w-full max-w-3xl">
      <p className="text-outlook font-semibold">{pet.folio}</p>
      <h1 className="text-2xl font-semibold break-words">Consultas y tratamientos de {pet.name}</h1>
      {canEdit ? <PetCareForm petId={pet.id} /> : null}
      <section className="mt-6">
        <h2 className="font-semibold">Historial</h2>
        <ul className="mt-3 space-y-3">
          {records.map((record) => (
            <li key={record.id} className="card p-4">
              <p className="text-sm text-ink-secondary">Fecha del tratamiento: {formatDateOnly(record.careDate)}</p>
              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                <div>
                  <p className="font-semibold">Diagnóstico</p>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{record.diagnosis || record.description}</p>
                </div>
                <div>
                  <p className="font-semibold">Tratamiento</p>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{record.treatment || "Sin tratamiento registrado"}</p>
                </div>
              </div>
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
