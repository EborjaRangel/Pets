import { notFound } from "next/navigation";
import { AvistarForm } from "@/components/AvistarForm";
import { SightingList } from "@/components/SightingList";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function AvistarPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const alert = await prisma.lostAlert.findUnique({
    where: { id },
    include: {
      pet: true,
      sightings: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!alert) notFound();

  return (
    <div className="w-full max-w-3xl">
      <div className="card page-card">
        <h1 className="text-2xl font-semibold">Reportar avistamiento</h1>
        <p className="text-sm text-ink-secondary mt-1">Búsqueda de {alert.pet.name}.</p>
        <AvistarForm alertId={alert.id} />
      </div>
      <section className="card page-card mt-4">
        <h2 className="font-semibold">Avistamientos</h2>
        <SightingList sightings={alert.sightings} />
      </section>
    </div>
  );
}
