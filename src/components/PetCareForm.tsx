"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function PetCareForm({ petId }: { petId: string }) {
  const router = useRouter();
  const [careDate, setCareDate] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch(`/api/pets/${petId}/consultas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ careDate, diagnosis, treatment }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar el registro.");
      return;
    }
    setDiagnosis("");
    setTreatment("");
    router.refresh();
  }

  return (
    <form className="card p-4 mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
      <h2 className="font-semibold">Agregar registro</h2>
      <label className="text-sm">
        Fecha del tratamiento
        <input className="field mt-1" type="date" value={careDate} onChange={(event) => setCareDate(event.target.value)} />
      </label>
      <label className="text-sm">
        Diagnóstico
        <textarea
          className="field mt-1 min-h-24"
          value={diagnosis}
          onChange={(event) => setDiagnosis(event.target.value)}
        />
      </label>
      <label className="text-sm">
        Tratamiento
        <textarea
          className="field mt-1 min-h-24"
          value={treatment}
          onChange={(event) => setTreatment(event.target.value)}
        />
      </label>
      {error ? <p className="text-danger text-sm">{error}</p> : null}
      <button className="btn-primary w-full sm:w-auto" type="submit">
        Guardar
      </button>
    </form>
  );
}
