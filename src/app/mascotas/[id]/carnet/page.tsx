import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { PrintButton } from "@/components/PrintButton";
import { APP_NAME } from "@/lib/app";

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

  const frontal = pet.photos.find((p) => p.shotType === "FRONTAL") ?? pet.photos[0];
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const qr = await QRCode.toDataURL(`${baseUrl}/mascotas/${pet.id}`);

  return (
    <div className="w-full max-w-xl card page-card">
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
      <PrintButton />
    </div>
  );
}
