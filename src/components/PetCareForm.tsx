"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function PetCareForm({ petId }: { petId: string }) {
  const router = useRouter();
  const [kind, setKind] = useState<"CONSULTA" | "TRATAMIENTO">("CONSULTA");
  const [careDate, setCareDate] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch(`/api/pets/${petId}/consultas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, careDate, description }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar el registro.");
      return;
    }
    setDescription("");
    router.refresh();
  }

  return (
    <form className="card p-4 mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
      <h2 className="font-semibold">Agregar registro</h2>
      <label className="text-sm">
        Tipo
        <select
          className="field mt-1"
          value={kind}
          onChange={(event) => setKind(event.target.value as "CONSULTA" | "TRATAMIENTO")}
        >
          <option value="CONSULTA">Consulta</option>
          <option value="TRATAMIENTO">Tratamiento</option>
        </select>
      </label>
      <label className="text-sm">
        Fecha
        <input className="field mt-1" type="date" value={careDate} onChange={(event) => setCareDate(event.target.value)} />
      </label>
      <label className="text-sm">
        Descripción
        <textarea
          className="field mt-1 min-h-24"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      {error ? <p className="text-danger text-sm">{error}</p> : null}
      <button className="btn-primary w-full sm:w-auto" type="submit">
        Guardar
      </button>
    </form>
  );
}
