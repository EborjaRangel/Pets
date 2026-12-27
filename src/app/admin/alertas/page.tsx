import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { alertRecoveryAt, formatSightingDateTime } from "@/lib/datetime";

export default async function AdminAlertasPage() {
  await requireAdmin();
  const alerts = await prisma.lostAlert.findMany({
    include: { pet: true, reporter: true, sightings: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="w-full">
      <h1 className="text-2xl font-semibold">Alertas de extravío</h1>
      <div className="mt-4 grid gap-3 md:hidden">
        {alerts.map((alert) => {
          const recoveredAt = alertRecoveryAt(alert);
          return (
            <article key={alert.id} className="card p-4 text-sm space-y-1">
              <Link className="text-outlook font-semibold" href={`/alertas/${alert.id}/seguimiento`}>
                {alert.pet.name}
              </Link>
              <p className="break-words">Dueño: {alert.reporter.fullName}</p>
              <p>Estado: {alert.status}</p>
              <p>Extravío: {formatSightingDateTime(alert.createdAt)}</p>
              {recoveredAt ? <p>Recuperación: {formatSightingDateTime(recoveredAt)}</p> : null}
              <p>Avistamientos: {alert.sightings.length}</p>
            </article>
          );
        })}
      </div>
      <div className="card mt-4 table-wrap hidden md:block">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="bg-surface-soft text-left">
            <tr>
              <th className="p-2">Mascota</th>
              <th className="p-2">Dueño</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Extravío</th>
              <th className="p-2">Recuperación</th>
              <th className="p-2">Avistamientos</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => {
              const recoveredAt = alertRecoveryAt(alert);
              return (
                <tr key={alert.id} className="border-t border-line">
                  <td className="p-2">
                    <Link className="text-outlook" href={`/alertas/${alert.id}/seguimiento`}>
                      {alert.pet.name}
                    </Link>
                  </td>
                  <td className="p-2">{alert.reporter.fullName}</td>
                  <td className="p-2">{alert.status}</td>
                  <td className="p-2">{formatSightingDateTime(alert.createdAt)}</td>
                  <td className="p-2">{recoveredAt ? formatSightingDateTime(recoveredAt) : "—"}</td>
                  <td className="p-2">{alert.sightings.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
