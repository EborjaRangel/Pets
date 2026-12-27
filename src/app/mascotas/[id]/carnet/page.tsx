import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { PrintButton } from "@/components/PrintButton";
import { APP_NAME } from "@/lib/app";
import { formatDateOnly } from "@/lib/datetime";

export default async function CarnetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: { photos: true, owner: { include: { profile: true } } },
  });
  if (!pet) notFound();
  if (pet.status === "FALLECIDA" && pet.ownerId !== user.id) notFound();
  if (pet.status !== "FALLECIDA" && user.role !== "ADMIN" && pet.ownerId !== user.id) notFound();

  const [vaccineRecords, careRecords] = await Promise.all([
    prisma.petVaccineRecord.findMany({
      where: { petId: pet.id },
      orderBy: [{ appliedDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.petCareRecord.findMany({
      where: { petId: pet.id },
      orderBy: [{ careDate: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const frontal = pet.photos.find((p) => p.shotType === "FRONTAL") ?? pet.photos[0];
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const qr = await QRCode.toDataURL(`${baseUrl}/mascotas/${pet.id}`);

  return (
    <div className="w-full max-w-3xl card page-card">
      <p className="text-outlook font-semibold">{APP_NAME} · Alcaldía Coyoacán · Carnet municipal</p>
      <div className="flex flex-col sm:flex-row gap-4 mt-4">
        {frontal ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={frontal.filePath} alt={pet.name} className="w-32 h-32 object-cover border border-line" />
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold break-words">{pet.name}</h1>
          <p>{pet.folio}</p>
          <p>
            {pet.species === "PERRO" ? "Perro" : "Gato"} · {pet.breed}
          </p>
          <p className="mt-2 text-sm break-words">Dueño: {pet.owner.fullName}</p>
          <p className="text-sm">Teléfono: {pet.owner.phone}</p>
          <p className="text-sm">
            {pet.owner.profile?.colonia}, Coyoacán
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR de la ficha" className="w-24 h-24 sm:ml-auto" />
      </div>

      <section className="mt-6">
        <h2 className="font-semibold">Historial de vacunas</h2>
        <ul className="mt-3 space-y-3">
          {vaccineRecords.map((record) => (
            <li key={record.id} className="border border-line p-3">
              <p className="font-semibold">{record.vaccine}</p>
              <p className="text-sm text-ink-secondary">Fecha de aplicación: {formatDateOnly(record.appliedDate)}</p>
            </li>
          ))}
        </ul>
        {vaccineRecords.length === 0 ? (
          <p className="text-sm text-ink-secondary mt-3">
            {pet.vaccines ? `Registro inicial: ${pet.vaccines}` : "Aún no hay vacunas registradas."}
          </p>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="font-semibold">Historial de consultas y tratamientos</h2>
        <ul className="mt-3 space-y-3">
          {careRecords.map((record) => (
            <li key={record.id} className="border border-line p-3">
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
        {careRecords.length === 0 ? (
          <p className="text-sm text-ink-secondary mt-3">Aún no hay consultas ni tratamientos.</p>
        ) : null}
      </section>

      <PrintButton />
      <Link href={`/mascotas/${pet.id}`} className="text-outlook text-sm mt-4 inline-block no-print">
        Volver a la ficha
      </Link>
    </div>
  );
}
