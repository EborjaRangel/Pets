"use client";

import { FormEvent, useState } from "react";

export function PetVaccinesForm({ petId, vaccines }: { petId: string; vaccines: string }) {
  const [value, setValue] = useState(vaccines);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const res = await fetch(`/api/pets/${petId}/vacunas`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vaccines: value }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudieron guardar las vacunas.");
      return;
    }
    setSaved(true);
  }

  return (
    <form className="mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
      <label className="text-sm">
        Vacunas
        <textarea className="field mt-1 min-h-28" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>
      {error ? <p className="text-danger text-sm">{error}</p> : null}
      {saved ? <p className="text-sm">Las vacunas quedaron guardadas.</p> : null}
      <button className="btn-primary w-full sm:w-auto" type="submit">
        Guardar vacunas
      </button>
    </form>
  );
}
