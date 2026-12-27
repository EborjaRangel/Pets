import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { MapboxMap } from "@/components/MapboxMap";
import { alertRecoveryAt, formatSightingDateTime } from "@/lib/datetime";

export default async function AlertaPublicaPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const alert = await prisma.lostAlert.findUnique({
    where: { id },
    include: { pet: { include: { photos: true } } },
  });
  if (!alert) notFound();
  const photo = alert.pet.photos.find((p) => p.shotType === "FRONTAL") ?? alert.pet.photos[0];
  const canFollow = user.role === "ADMIN" || alert.reporterId === user.id;
  const recoveredAt = alertRecoveryAt(alert);

  return (
    <div className="w-full max-w-3xl">
      <h1 className="text-2xl font-semibold break-words">Se busca a {alert.pet.name}</h1>
      <p className="text-ink-secondary mt-1">
        {alert.pet.species === "PERRO" ? "Perro" : "Gato"} · {alert.pet.color} · {alert.coloniaHint}
      </p>
      <p className="text-sm mt-2">Extravío: {formatSightingDateTime(alert.createdAt)}</p>
      {recoveredAt ? (
        <p className="text-sm">Recuperación: {formatSightingDateTime(recoveredAt)}</p>
      ) : null}
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.filePath} alt={alert.pet.name} className="mt-4 w-full max-w-48 h-48 object-cover border border-line" />
      ) : null}
      <p className="mt-4">{alert.description}</p>
      <div className="mt-4">
        <MapboxMap markers={[{ lat: alert.lat, lng: alert.lng, color: "#d13438", label: "Último punto conocido" }]} />
      </div>
      <div className="mt-4 flex flex-col sm:flex-row flex-wrap gap-2">
        <Link className="btn-primary w-full sm:w-auto" href={`/alertas/${alert.id}/avistar`}>
          Enviar foto de avistamiento
        </Link>
        {canFollow ? (
          <Link className="btn-secondary w-full sm:w-auto" href={`/alertas/${alert.id}/seguimiento`}>
            Ver seguimiento
          </Link>
        ) : null}
      </div>
    </div>
  );
}
