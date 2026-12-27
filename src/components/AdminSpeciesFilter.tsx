"use client";

import { useRouter } from "next/navigation";

type Props = {
  value: "" | "PERRO" | "GATO";
  basePath: string;
};

export function AdminSpeciesFilter({ value, basePath }: Props) {
  const router = useRouter();

  return (
    <label className="text-sm block max-w-xs">
      Especie
      <select
        className="field mt-1"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          router.push(next ? `${basePath}?especie=${next}` : basePath);
        }}
      >
        <option value="">Todas</option>
        <option value="PERRO">Perro</option>
        <option value="GATO">Gato</option>
      </select>
    </label>
  );
}
