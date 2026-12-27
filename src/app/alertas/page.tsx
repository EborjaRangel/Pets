import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { alertRecoveryAt, formatSightingDateTime } from "@/lib/datetime";

export default async function AlertasPage() {
  await requireUser();
  const alerts = await prisma.lostAlert.findMany({
    where: { status: { in: ["ABIERTA", "EN_SEGUIMIENTO", "RECUPERADA"] } },
    include: { pet: { include: { photos: true } } },
    orderBy: { createdAt: "desc" },
  });
  const openAlerts = alerts.filter((alert) => alert.status !== "RECUPERADA");
  const recoveredAlerts = alerts.filter((alert) => alert.status === "RECUPERADA");

  return (
    <div>
      <h1 className="text-2xl font-semibold">Mascotas extraviadas</h1>
      <p className="text-ink-secondary mt-1">Avisos para dueños registrados en Coyoacán.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {openAlerts.map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
      </div>
      {openAlerts.length === 0 ? (
        <p className="text-sm text-ink-secondary mt-4">No hay alertas abiertas.</p>
      ) : null}
      {recoveredAlerts.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Mascotas recuperadas</h2>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {recoveredAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function AlertCard({
  alert,
}: {
  alert: {
    id: string;
    status: string;
    createdAt: Date;
    recoveredAt: Date | null;
    updatedAt: Date;
    coloniaHint: string | null;
    pet: {
      name: string;
      species: string;
      breed: string;
      color: string;
      photos: { shotType: string; filePath: string }[];
    };
  };
}) {
  const photo = alert.pet.photos.find((p) => p.shotType === "FRONTAL") ?? alert.pet.photos[0];
  const recoveredAt = alertRecoveryAt(alert);
  return (
    <article className="card p-4 flex flex-col sm:flex-row gap-3">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.filePath} alt={alert.pet.name} className="w-24 h-24 object-cover shrink-0" />
      ) : null}
      <div className="min-w-0">
        <h2 className="font-semibold">{alert.pet.name}</h2>
        <p className="text-sm text-ink-secondary">
          {alert.pet.species === "PERRO" ? "Perro" : "Gato"} · {alert.pet.color} · {alert.coloniaHint}
        </p>
        {alert.status === "RECUPERADA" ? (
          <p className="text-sm mt-1">Raza: {alert.pet.breed}</p>
        ) : null}
        <p className="text-sm mt-1">Extravío: {formatSightingDateTime(alert.createdAt)}</p>
        {recoveredAt ? (
          <p className="text-sm">Recuperación: {formatSightingDateTime(recoveredAt)}</p>
        ) : null}
        {alert.status === "RECUPERADA" ? null : (
          <Link className="text-outlook text-sm" href={`/alertas/${alert.id}`}>
            Ver búsqueda
          </Link>
        )}
      </div>
    </article>
  );
}
