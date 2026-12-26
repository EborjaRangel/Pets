import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function AlertasPage() {
  await requireUser();
  const alerts = await prisma.lostAlert.findMany({
    where: { status: { in: ["ABIERTA", "EN_SEGUIMIENTO"] } },
    include: { pet: { include: { photos: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Mascotas extraviadas</h1>
      <p className="text-ink-secondary mt-1">Avisos para dueños registrados en Coyoacán.</p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {alerts.map((alert) => {
          const photo = alert.pet.photos.find((p) => p.shotType === "FRONTAL") ?? alert.pet.photos[0];
          return (
            <article key={alert.id} className="card p-4 flex flex-col sm:flex-row gap-3">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.filePath} alt={alert.pet.name} className="w-24 h-24 object-cover shrink-0" />
              ) : null}
              <div className="min-w-0">
                <h2 className="font-semibold">{alert.pet.name}</h2>
                <p className="text-sm text-ink-secondary">
                  {alert.pet.species === "PERRO" ? "Perro" : "Gato"} · {alert.pet.color} · {alert.coloniaHint}
                </p>
                <Link className="text-outlook text-sm" href={`/alertas/${alert.id}`}>
                  Ver búsqueda
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
