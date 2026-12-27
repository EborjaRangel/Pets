"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MapboxMap } from "@/components/MapboxMap";
import { compressImageFile } from "@/lib/compressImage";
import { formatSightingDateTime } from "@/lib/datetime";

export function AvistarForm({ alertId }: { alertId: string }) {
  const router = useRouter();
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [photoAt, setPhotoAt] = useState<Date | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const preparedPhoto = useRef<Promise<File> | null>(null);

  return (
    <Formik
      initialValues={{ comment: "" }}
      validationSchema={Yup.object({ comment: Yup.string().required("Describe lo que viste") })}
      onSubmit={async (values) => {
        if (!picked || !photo) {
          setError("Marca el punto en el mapa y sube una foto.");
          return;
        }
        setError("");
        setSaving(true);
        try {
          const compressed = await (preparedPhoto.current ?? compressImageFile(photo));
          const form = new FormData();
          form.set("comment", values.comment);
          form.set("lat", String(picked.lat));
          form.set("lng", String(picked.lng));
          form.set("photo", compressed);
          const res = await fetch(`/api/alerts/${alertId}/sightings`, { method: "POST", body: form });
          const payload = await res.text();
          let data: { error?: string } = {};
          try {
            data = payload ? (JSON.parse(payload) as { error?: string }) : {};
          } catch {
            data = {};
          }
          if (!res.ok) {
            setError(
              data.error ??
                (res.status === 413
                  ? "La foto pesa demasiado. Intenta de nuevo con una foto más ligera."
                  : "No se pudo enviar."),
            );
            return;
          }
          router.push(`/alertas/${alertId}`);
          router.refresh();
        } catch (submitError) {
          setError(
            submitError instanceof Error
              ? submitError.message
              : "No se pudo enviar el avistamiento. Revisa tu conexión e inténtalo de nuevo.",
          );
        } finally {
          setSaving(false);
        }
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
            accept="image/*,.heic,.heif"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setPhoto(file);
              setPhotoAt(file ? new Date() : null);
              preparedPhoto.current = file ? compressImageFile(file) : null;
              void preparedPhoto.current?.catch(() => {
                preparedPhoto.current = null;
              });
              setPreviewUrl((current) => {
                if (current) URL.revokeObjectURL(current);
                return file ? URL.createObjectURL(file) : "";
              });
            }}
          />
        </label>
        {previewUrl && photoAt ? (
          <div className="sighting-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Foto del avistamiento" className="sighting-photo" />
            <p className="text-sm font-semibold">{formatSightingDateTime(photoAt)}</p>
          </div>
        ) : null}
        <MapboxMap pickable picked={picked} onPick={setPicked} />
        {error ? <p className="text-danger text-sm">{error}</p> : null}
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "Enviando..." : "Enviar avistamiento"}
        </button>
      </Form>
    </Formik>
  );
}
