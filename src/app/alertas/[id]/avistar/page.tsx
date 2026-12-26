"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { MapboxMap } from "@/components/MapboxMap";

export default function AvistarPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");

  return (
    <div className="w-full max-w-3xl card page-card">
      <h1 className="text-2xl font-semibold">Reportar avistamiento</h1>
      <Formik
        initialValues={{ comment: "" }}
        validationSchema={Yup.object({ comment: Yup.string().required("Describe lo que viste") })}
        onSubmit={async (values) => {
          if (!picked || !photo) {
            setError("Marca el punto en el mapa y sube una foto.");
            return;
          }
          const form = new FormData();
          form.set("comment", values.comment);
          form.set("lat", String(picked.lat));
          form.set("lng", String(picked.lng));
          form.set("photo", photo);
          const res = await fetch(`/api/alerts/${params.id}/sightings`, { method: "POST", body: form });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo enviar.");
            return;
          }
          router.push(`/alertas/${params.id}`);
        }}
      >
        <Form className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            Comentario
            <Field as="textarea" className="field mt-1" name="comment" />
            <ErrorMessage className="text-danger text-xs" name="comment" component="div" />
          </label>
          <label className="text-sm">
            Foto de la mascota vista en la calle
            <input
              className="field mt-1"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            />
          </label>
          <MapboxMap pickable picked={picked} onPick={setPicked} />
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <button className="btn-primary" type="submit">
            Enviar avistamiento
          </button>
        </Form>
      </Formik>
    </div>
  );
}
