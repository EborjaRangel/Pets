"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function PetVaccinesForm({
  petId,
  species,
  options,
}: {
  petId: string;
  species: "PERRO" | "GATO";
  options: readonly string[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [appliedDate, setAppliedDate] = useState("");
  const [error, setError] = useState("");

  function toggle(vaccine: string) {
    setSelected((current) =>
      current.includes(vaccine) ? current.filter((item) => item !== vaccine) : [...current, vaccine],
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch(`/api/pets/${petId}/vacunas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vaccines: selected, appliedDate }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "No se pudieron guardar las vacunas.");
      return;
    }
    setSelected([]);
    router.refresh();
  }

  return (
    <form className="card p-4 mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
      <h2 className="font-semibold">Registrar vacunas</h2>
      <p className="text-sm text-ink-secondary">
        Vacunas de {species === "PERRO" ? "perro" : "gato"}. Selecciona las que se aplicaron.
      </p>
      <fieldset className="grid sm:grid-cols-2 gap-2">
        <legend className="text-sm mb-2">Tipos de vacuna</legend>
        {options.map((vaccine) => (
          <label key={vaccine} className="flex items-start gap-2 text-sm">
            <input
              className="mt-1"
              type="checkbox"
              checked={selected.includes(vaccine)}
              onChange={() => toggle(vaccine)}
            />
            <span>{vaccine}</span>
          </label>
        ))}
      </fieldset>
      <label className="text-sm">
        Fecha de aplicación
        <input
          className="field mt-1"
          type="date"
          value={appliedDate}
          onChange={(event) => setAppliedDate(event.target.value)}
        />
      </label>
      {error ? <p className="text-danger text-sm">{error}</p> : null}
      <button className="btn-primary w-full sm:w-auto" type="submit">
        Guardar vacunas
      </button>
    </form>
  );
}
