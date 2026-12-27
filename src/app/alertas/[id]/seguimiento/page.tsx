import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { persistAlertTrack } from "@/lib/alertTrack";
import { AlertTracking } from "@/components/AlertTracking";
import { SeguimientoActions } from "@/components/SeguimientoActions";
import { SightingList } from "@/components/SightingList";
import { alertRecoveryAt, formatSightingDateTime } from "@/lib/datetime";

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

  let track = null;
  try {
    track = await persistAlertTrack(alert.id);
  } catch {
    track = null;
  }
  const recoveredAt = alertRecoveryAt(alert);

  return (
    <div>
      <h1 className="text-2xl font-semibold break-words">Seguimiento de {alert.pet.name}</h1>
      <p className="text-ink-secondary mt-1">Estado: {alert.status}</p>
      <p className="text-sm mt-1">Extravío: {formatSightingDateTime(alert.createdAt)}</p>
      {recoveredAt ? (
        <p className="text-sm">Recuperación: {formatSightingDateTime(recoveredAt)}</p>
      ) : null}
      <div className="mt-4">
        <AlertTracking
          lost={{ lat: alert.lat, lng: alert.lng, at: alert.createdAt.toISOString() }}
          track={track}
        />
      </div>
      <SeguimientoActions alertId={alert.id} />
      <section className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="card p-4">
          <h2 className="font-semibold">Avistamientos</h2>
          <SightingList sightings={alert.sightings} />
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
