import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function PanelPage() {
  const user = await requireUser();
  const pets = await prisma.pet.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    include: { photos: true },
    orderBy: { createdAt: "desc" },
  });
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold break-words">Hola, {user.fullName}</h1>
      <p className="text-ink-secondary mt-1 break-words">
        {user.profile
          ? `${user.profile.street} ${user.profile.extNumber}, ${user.profile.colonia}`
          : "Panel de alcaldía"}
      </p>
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <section className="card p-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="font-semibold">{user.role === "ADMIN" ? "Padrón de mascotas" : "Mis mascotas"}</h2>
            {user.role === "DUENO" ? (
              <Link href="/mascotas/nueva" className="text-outlook text-sm">
                Registrar
              </Link>
            ) : null}
          </div>
          <ul className="mt-3 space-y-2">
            {pets.map((pet) => (
              <li key={pet.id} className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-line py-2">
                <span className="break-words">
                  {pet.name} · {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.folio}
                  {pet.status === "FALLECIDA" ? " · En memoria" : ""}
                </span>
                {pet.status === "FALLECIDA" && pet.ownerId !== user.id ? (
                  <span className="text-ink-secondary shrink-0">Privada</span>
                ) : (
                  <Link className="text-outlook shrink-0" href={`/mascotas/${pet.id}`}>
                    Ficha
                  </Link>
                )}
              </li>
            ))}
            {pets.length === 0 ? <li className="text-sm text-ink-secondary">Aún no hay mascotas.</li> : null}
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="font-semibold">Avisos de extravío</h2>
          <ul className="mt-3 space-y-2">
            {notifications.map((item) => (
              <li key={item.id} className="border-b border-line py-2">
                <Link href={`/alertas/${item.alertId}`} className="font-medium">
                  {item.title}
                </Link>
                <p className="text-sm text-ink-secondary">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
