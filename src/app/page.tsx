import Link from "next/link";
import { APP_NAME } from "@/lib/app";

export default function HomePage() {
  return (
    <div className="w-full max-w-4xl">
      <p className="text-outlook font-semibold">{APP_NAME} · Alcaldía Coyoacán</p>
      <h1 className="text-2xl sm:text-3xl font-semibold mt-2">Registro y búsqueda de mascotas</h1>
      <p className="mt-3 text-ink-secondary max-w-2xl">
        Servicio gratuito para dueños de perros y gatos que viven en Coyoacán. Captura la ficha,
        imprime el carnet y, si tu mascota se pierde, avisa a la comunidad con el punto donde se
        extravió.
      </p>
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <Link href="/registro" className="btn-primary w-full sm:w-auto">
          Crear cuenta
        </Link>
        <Link href="/login" className="btn-secondary w-full sm:w-auto">
          Ya tengo cuenta
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        <div className="card p-4">
          <h2 className="font-semibold">Ficha y carnet</h2>
          <p className="text-sm text-ink-secondary mt-2">5 fotos, datos del dueño y domicilio georreferenciado.</p>
        </div>
        <div className="card p-4">
          <h2 className="font-semibold">Alerta comunitaria</h2>
          <p className="text-sm text-ink-secondary mt-2">Aviso a todos los dueños con mapa del extravío.</p>
        </div>
        <div className="card p-4">
          <h2 className="font-semibold">Sin costo</h2>
          <p className="text-sm text-ink-secondary mt-2">El ciudadano no paga suscripción ni el uso de {APP_NAME}.</p>
        </div>
      </div>
    </div>
  );
}
