import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { MapboxMap } from "@/components/MapboxMap";
import { SeguimientoActions } from "@/components/SeguimientoActions";

export default async function SeguimientoPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const alert = await prisma.lostAlert.findUnique({
    where: { id },
    include: {
      pet: true,
      sightings: { orderBy: { createdAt: "desc" } },
      updates: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!alert) notFound();
  if (user.role !== "ADMIN" && alert.reporterId !== user.id) {
    return (
      <div className="card page-card">
        <h1 className="text-xl font-semibold">Acceso denegado</h1>
        <p className="mt-2 text-ink-secondary">Solo el dueño que reportó la pérdida puede ver este seguimiento.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold break-words">Seguimiento de {alert.pet.name}</h1>
      <p className="text-ink-secondary mt-1">Estado: {alert.status}</p>
      <div className="mt-4">
        <MapboxMap
          markers={[
            { lat: alert.lat, lng: alert.lng, color: "#d13438", label: "Extravío" },
            ...alert.sightings.map((s) => ({ lat: s.lat, lng: s.lng, color: "#0078d4", label: "Avistamiento" })),
          ]}
        />
      </div>
      <SeguimientoActions alertId={alert.id} />
      <section className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="card p-4">
          <h2 className="font-semibold">Avistamientos</h2>
          <ul className="mt-3 space-y-3">
            {alert.sightings.map((sighting) => (
              <li key={sighting.id} className="border-b border-line pb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sighting.photoPath} alt="Avistamiento" className="w-32 h-24 object-cover" />
                <p className="text-sm mt-1">{sighting.comment}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <h2 className="font-semibold">Bitácora</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {alert.updates.map((update) => (
              <li key={update.id}>{update.note}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
