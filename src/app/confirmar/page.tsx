"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { APP_NAME } from "@/lib/app";

function ConfirmarForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, accepted }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudo confirmar la inscripción.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="w-full max-w-xl card page-card">
        <h1 className="text-2xl font-semibold">Inscripción confirmada</h1>
        <p className="mt-2 text-ink-secondary">
          Quedó registrada tu aceptación voluntaria al programa. Ya puedes entrar con tu correo y contraseña.
        </p>
        <Link href="/login" className="btn-primary inline-block mt-4">
          Entrar
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl card page-card">
      <h1 className="text-2xl font-semibold">Confirmar inscripción voluntaria</h1>
      <p className="mt-2 text-ink-secondary">
        {APP_NAME}, el programa municipal de registro y búsqueda de mascotas de la Alcaldía Coyoacán, es
        gratuito y de participación voluntaria.
      </p>
      <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit}>
        <label className="text-sm flex items-start gap-2">
          <input
            className="mt-1"
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>
            Confirmo que me inscribí de manera voluntaria al programa y que los datos que registré son míos.
          </span>
        </label>
        {error ? <p className="text-danger text-sm">{error}</p> : null}
        <button className="btn-primary" type="submit">
          Aceptar y confirmar
        </button>
      </form>
    </div>
  );
}

export default function ConfirmarPage() {
  return (
    <Suspense>
      <ConfirmarForm />
    </Suspense>
  );
}
