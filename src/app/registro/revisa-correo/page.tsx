"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { APP_NAME } from "@/lib/app";

function RevisaCorreo() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const warning = params.get("warning") ?? "";
  const [message, setMessage] = useState(warning);
  const [error, setError] = useState("");

  async function resend(event: FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/register/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudo reenviar el correo.");
      return;
    }
    setMessage("Si la cuenta sigue pendiente, enviamos un nuevo correo de confirmación.");
  }

  return (
    <div className="w-full max-w-xl card page-card">
      <h1 className="text-2xl font-semibold">Revisa tu correo</h1>
      <p className="mt-2 text-ink-secondary break-words">
        Te enviamos un mensaje de {APP_NAME} a {email || "tu correo"} para que confirmes que te
        inscribiste de manera voluntaria al programa. La cuenta se activa cuando aceptas esa confirmación.
      </p>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      {error ? <p className="mt-3 text-danger text-sm">{error}</p> : null}
      <form className="mt-4" onSubmit={resend}>
        <button className="btn-secondary" type="submit">
          Reenviar correo
        </button>
      </form>
      <Link href="/login" className="text-outlook text-sm mt-4 inline-block">
        Ir a entrar
      </Link>
    </div>
  );
}

export default function RevisaCorreoPage() {
  return (
    <Suspense>
      <RevisaCorreo />
    </Suspense>
  );
}
