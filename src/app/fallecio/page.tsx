"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type PetOption = { id: string; name: string; folio: string };

export default function FallecioPage() {
  const router = useRouter();
  const [pets, setPets] = useState<PetOption[]>([]);
  const [error, setError] = useState("");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    void fetch("/api/mis-mascotas")
      .then((r) => r.json())
      .then((data) => setPets(data.pets ?? []));
  }, []);

  return (
    <div className="w-full max-w-3xl card page-card">
      <h1 className="text-2xl font-semibold">Falleció mi mascota</h1>
      <p className="mt-3 text-ink">
        Sabemos que fue un momento muy triste, porque se vuelven parte de nuestra familia.
      </p>
      <Formik
        initialValues={{ petId: "", deathDate: "", deathCause: "" }}
        validationSchema={Yup.object({
          petId: Yup.string().required("Selecciona la mascota"),
          deathDate: Yup.string().required("Indica la fecha de fallecimiento"),
          deathCause: Yup.string(),
        })}
        onSubmit={async (values) => {
          setError("");
          const res = await fetch(`/api/pets/${values.petId}/fallecimiento`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              deathDate: values.deathDate,
              deathCause: values.deathCause,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo guardar.");
            return;
          }
          router.push(`/mascotas/${values.petId}`);
          router.refresh();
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
            Fecha de fallecimiento
            <Field className="field mt-1" type="date" name="deathDate" max={today} />
            <ErrorMessage className="text-danger text-xs" name="deathDate" component="div" />
          </label>
          <label className="text-sm">
            Causa de fallecimiento (opcional)
            <Field as="textarea" className="field mt-1" name="deathCause" />
          </label>
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <button className="btn-primary" type="submit">
            Guardar
          </button>
        </Form>
      </Formik>
    </div>
  );
}
