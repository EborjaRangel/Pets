"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { MapboxMap } from "@/components/MapboxMap";
import { useRouter } from "next/navigation";

type PetOption = { id: string; name: string; folio: string };

export default function ExtravioPage() {
  const router = useRouter();
  const [pets, setPets] = useState<PetOption[]>([]);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/mis-mascotas")
      .then((r) => r.json())
      .then((data) => setPets(data.pets ?? []));
  }, []);

  return (
    <div className="w-full max-w-3xl card page-card">
      <h1 className="text-2xl font-semibold">Reportar extravío</h1>
      <p className="text-sm text-ink-secondary mt-1">Marca en el mapa dónde se perdió. Se avisará a los demás dueños.</p>
      <Formik
        initialValues={{ petId: "", description: "" }}
        validationSchema={Yup.object({
          petId: Yup.string().required("Selecciona la mascota"),
          description: Yup.string().required("Describe lo ocurrido"),
        })}
        onSubmit={async (values) => {
          if (!picked) {
            setError("Marca en el mapa el punto del extravío.");
            return;
          }
          const res = await fetch("/api/alerts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...values, ...picked }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo crear la alerta.");
            return;
          }
          router.push(`/alertas/${data.id}/seguimiento`);
        }}
      >
        <Form className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            Mascota
            <Field as="select" className="field mt-1" name="petId">
              <option value="">Selecciona</option>
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} · {pet.folio}
                </option>
              ))}
            </Field>
            <ErrorMessage className="text-danger text-xs" name="petId" component="div" />
          </label>
          <label className="text-sm">
            Descripción
            <Field as="textarea" className="field mt-1" name="description" />
            <ErrorMessage className="text-danger text-xs" name="description" component="div" />
          </label>
          <MapboxMap pickable picked={picked} onPick={setPicked} />
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <button className="btn-primary" type="submit">
            Publicar alerta
          </button>
        </Form>
      </Formik>
    </div>
  );
}
