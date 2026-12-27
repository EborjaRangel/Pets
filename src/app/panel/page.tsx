import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AdminSearchForm } from "@/components/AdminSearchForm";

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function PanelPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const user = await requireUser();
  const query = user.role === "ADMIN" ? firstParam((await searchParams).q).trim() : "";
  const pets = await prisma.pet.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    include: { photos: true },
    orderBy: { createdAt: "desc" },
  });

  const matches =
    user.role === "ADMIN" && query
      ? await prisma.pet.findMany({
          where: {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { folio: { contains: query, mode: "insensitive" } },
              { owner: { fullName: { contains: query, mode: "insensitive" } } },
              { owner: { email: { contains: query, mode: "insensitive" } } },
              { owner: { firstName: { contains: query, mode: "insensitive" } } },
              { owner: { lastName: { contains: query, mode: "insensitive" } } },
            ],
          },
          include: { photos: true, owner: { include: { profile: true } } },
          orderBy: [{ owner: { fullName: "asc" } }, { createdAt: "desc" }],
        })
      : [];

  const ownerMatches =
    user.role === "ADMIN" && query
      ? await prisma.user.findMany({
          where: {
            role: "DUENO",
            pets: { none: {} },
            OR: [
              { fullName: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
              { firstName: { contains: query, mode: "insensitive" } },
              { lastName: { contains: query, mode: "insensitive" } },
            ],
          },
          include: { profile: true },
          orderBy: { fullName: "asc" },
        })
      : [];

  return (
    <div>
      <h1 className="text-2xl font-semibold break-words">Hola, {user.fullName}</h1>
      <p className="text-ink-secondary mt-1 break-words">
        {user.profile
          ? `${user.profile.street} ${user.profile.extNumber}, ${user.profile.colonia}`
          : "Panel de alcaldía"}
      </p>

      {user.role === "ADMIN" ? <AdminSearchForm query={query} /> : null}

      {user.role === "ADMIN" && query ? (
        <section className="mt-6">
          <h2 className="font-semibold">Resultados</h2>
          <p className="text-sm text-ink-secondary mt-1">
            Coincidencias para “{query}”.
          </p>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {matches.map((pet) => {
              const photo = pet.photos.find((item) => item.shotType === "FRONTAL") ?? pet.photos[0];
              const deceased = pet.status === "FALLECIDA";
              return (
                <article key={pet.id} className="card p-4 flex flex-col sm:flex-row gap-3">
                  {photo && !deceased ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo.filePath} alt={pet.name} className="w-24 h-24 object-cover shrink-0" />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-outlook font-semibold">{pet.folio}</p>
                    <h3 className="uppercase font-semibold text-[#1877F2] break-words">{pet.name}</h3>
                    <p className="text-sm text-ink-secondary">
                      {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.breed} · {pet.status}
                    </p>
                    <p className="text-sm break-words mt-1">Dueño: {pet.owner.fullName}</p>
                    <p className="text-sm break-all">{pet.owner.email}</p>
                    <p className="text-sm">Colonia: {pet.owner.profile?.colonia ?? "—"}</p>
                    {deceased ? (
                      <p className="text-sm text-ink-secondary mt-2">Ficha privada</p>
                    ) : (
                      <Link className="text-outlook text-sm mt-2 inline-block" href={`/mascotas/${pet.id}`}>
                        Ver ficha
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
            {ownerMatches.map((owner) => (
              <article key={owner.id} className="card p-4">
                <p className="text-outlook font-semibold">Usuario</p>
                <h3 className="font-semibold break-words">{owner.fullName}</h3>
                <p className="text-sm break-all">{owner.email}</p>
                <p className="text-sm">Colonia: {owner.profile?.colonia ?? "—"}</p>
                <p className="text-sm text-ink-secondary mt-2">Este usuario aún no tiene mascotas.</p>
              </article>
            ))}
          </div>
          {matches.length === 0 && ownerMatches.length === 0 ? (
            <p className="text-sm text-ink-secondary mt-4">No hay coincidencias.</p>
          ) : null}
        </section>
      ) : (
        <section className="card p-4 mt-6">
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
                  <span className="uppercase font-semibold text-[#1877F2]">{pet.name}</span>
                  {" · "}
                  {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.folio}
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
      )}
    </div>
  );
}
