"use client";

import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import { PHOTO_SHOTS } from "@/lib/shots";
import { breedImageSrc, breedsForSpecies, isValidBreed } from "@/lib/breeds";
import { compressImageFile } from "@/lib/compressImage";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";

type PetFormValues = {
  name: string;
  species: "PERRO" | "GATO";
  breed: string;
  sex: "MACHO" | "HEMBRA";
  ageYears: number;
  color: string;
  marks: string;
  sterilized: boolean;
  vaccines: string;
  microchip: string;
};

const schema = Yup.object({
  name: Yup.string().required("El nombre es obligatorio"),
  species: Yup.mixed<"PERRO" | "GATO">().oneOf(["PERRO", "GATO"]).required(),
  breed: Yup.string()
    .required("La raza es obligatoria")
    .test("species-breed", "Selecciona una raza de la lista", function (value) {
      return isValidBreed(this.parent.species, value ?? "");
    }),
  sex: Yup.mixed<"MACHO" | "HEMBRA">().oneOf(["MACHO", "HEMBRA"]).required(),
  ageYears: Yup.number().min(0).max(30).required("La edad es obligatoria"),
  color: Yup.string().required("El color es obligatorio"),
  marks: Yup.string().required("Las señas son obligatorias"),
  vaccines: Yup.string().required("Indica las vacunas"),
});

function SpeciesAndBreedFields() {
  const { values, setFieldValue } = useFormikContext<PetFormValues>();
  const breeds = breedsForSpecies(values.species);
  const breedPhoto = breedImageSrc(values.species, values.breed);

  return (
    <>
      <label className="text-sm">
        Especie
        <Field
          as="select"
          className="field mt-1"
          name="species"
          onChange={(event: ChangeEvent<HTMLSelectElement>) => {
            void setFieldValue("species", event.target.value);
            void setFieldValue("breed", "");
          }}
        >
          <option value="PERRO">Perro</option>
          <option value="GATO">Gato</option>
        </Field>
      </label>
      <label className="text-sm">
        Raza
        <Field as="select" className="field mt-1" name="breed">
          <option value="">Selecciona</option>
          {breeds.map((breed) => (
            <option key={breed} value={breed}>
              {breed}
            </option>
          ))}
        </Field>
        {breedPhoto ? (
          <span className="breed-preview">
            <Image
              src={breedPhoto}
              alt={`Ejemplo de ${values.breed}`}
              width={160}
              height={160}
              className="breed-preview-img"
            />
          </span>
        ) : null}
        <ErrorMessage className="text-danger text-xs" name="breed" component="div" />
      </label>
    </>
  );
}

export default function NuevaMascotaPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});

  return (
    <div className="w-full max-w-3xl card page-card">
      <h1 className="text-2xl font-semibold">Registrar mascota</h1>
      <p className="text-sm text-ink-secondary mt-1">Solo perros y gatos. Debes subir 5 fotos.</p>
      <Formik
        initialValues={{
          name: "",
          species: "PERRO",
          breed: "",
          sex: "MACHO",
          ageYears: 1,
          color: "",
          marks: "",
          sterilized: false,
          vaccines: "",
          microchip: "",
        }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          const missing = PHOTO_SHOTS.some((shot) => !files[shot.key]);
          if (missing) {
            setError("Debes subir las 5 fotos.");
            return;
          }
          setSaving(true);
          try {
            const form = new FormData();
            Object.entries(values).forEach(([key, value]) => form.set(key, String(value)));
            for (const shot of PHOTO_SHOTS) {
              const original = files[shot.key];
              if (!original) {
                setError("Debes subir las 5 fotos.");
                return;
              }
              const compressed = await compressImageFile(original);
              form.set(shot.key, compressed);
            }
            const res = await fetch("/api/pets", { method: "POST", body: form });
            const payload = await res.text();
            let data: { id?: string; error?: string } = {};
            try {
              data = payload ? (JSON.parse(payload) as { id?: string; error?: string }) : {};
            } catch {
              data = {};
            }
            if (!res.ok || !data.id) {
              setError(
                data.error ??
                  (res.status === 413
                    ? "Las fotos pesan demasiado. Intenta de nuevo con fotos más ligeras."
                    : "No se pudo guardar la ficha."),
              );
              return;
            }
            router.push(`/mascotas/${data.id}`);
          } catch (submitError) {
            setError(
              submitError instanceof Error
                ? submitError.message
                : "No se pudo guardar la ficha. Revisa tu conexión e inténtalo de nuevo.",
            );
          } finally {
            setSaving(false);
          }
        }}
      >
        <Form className="mt-4 grid md:grid-cols-2 gap-3">
          <label className="text-sm">
            Nombre
            <Field className="field mt-1" name="name" />
            <ErrorMessage className="text-danger text-xs" name="name" component="div" />
          </label>
          <SpeciesAndBreedFields />
          <label className="text-sm">
            Sexo
            <Field as="select" className="field mt-1" name="sex">
              <option value="MACHO">Macho</option>
              <option value="HEMBRA">Hembra</option>
            </Field>
          </label>
          <label className="text-sm">
            Edad (años)
            <Field className="field mt-1" name="ageYears" type="number" />
          </label>
          <label className="text-sm">
            Color
            <Field className="field mt-1" name="color" />
          </label>
          <label className="text-sm md:col-span-2">
            Señas particulares
            <Field className="field mt-1" name="marks" />
          </label>
          <label className="text-sm md:col-span-2">
            Vacunas
            <Field className="field mt-1" name="vaccines" />
          </label>
          <label className="text-sm">
            Microchip (opcional)
            <Field className="field mt-1" name="microchip" />
          </label>
          <label className="text-sm flex items-center gap-2 mt-6">
            <Field type="checkbox" name="sterilized" />
            Esterilizado
          </label>
          {PHOTO_SHOTS.map((shot) => (
            <label key={shot.key} className="text-sm">
              Foto {shot.label}
              <input
                className="field mt-1"
                type="file"
                accept="image/*,.heic,.heif"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  setFiles((prev) => ({ ...prev, [shot.key]: file }));
                  setPreviews((prev) => {
                    if (prev[shot.key]) URL.revokeObjectURL(prev[shot.key]);
                    return { ...prev, [shot.key]: file ? URL.createObjectURL(file) : "" };
                  });
                }}
              />
              {previews[shot.key] ? (
                // Vista previa local de la foto elegida en el dispositivo.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previews[shot.key]}
                  alt={`Vista previa ${shot.label}`}
                  className="pet-photo-preview"
                />
              ) : null}
            </label>
          ))}
          {error ? <p className="text-danger text-sm md:col-span-2">{error}</p> : null}
          <button className="btn-primary md:col-span-2" type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Guardar ficha"}
          </button>
        </Form>
      </Formik>
    </div>
  );
}
