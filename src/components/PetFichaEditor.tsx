"use client";

import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PHOTO_SHOTS } from "@/lib/shots";
import { breedImageSrc, breedsForSpecies, isValidBreed } from "@/lib/breeds";
import { compressImageFile } from "@/lib/compressImage";
import { useRef, useState, type ChangeEvent } from "react";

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

export type EditablePet = {
  id: string;
  name: string;
  species: "PERRO" | "GATO";
  breed: string;
  sex: "MACHO" | "HEMBRA";
  ageYears: number;
  color: string;
  marks: string;
  sterilized: boolean;
  vaccines: string;
  microchip: string | null;
  photos: { shotType: string; filePath: string }[];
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
  ageYears: Yup.number()
    .typeError("La edad es obligatoria")
    .min(0, "La edad no puede ser negativa")
    .max(30, "Revisa la edad")
    .required("La edad es obligatoria"),
  color: Yup.string().required("El color es obligatorio"),
  marks: Yup.string().required("Las señas son obligatorias"),
  vaccines: Yup.string().required("Indica las vacunas"),
});

function withTimeout<T>(promise: Promise<T>, ms: number, message: string) {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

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

export function PetFichaEditor({ pet }: { pet: EditablePet }) {
  const router = useRouter();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const preparedPhotos = useRef<Record<string, Promise<File>>>({});
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [preparing, setPreparing] = useState(0);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});

  function showError(message: string) {
    setError(message);
    window.setTimeout(() => {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }

  function resetPhotos() {
    Object.values(previews).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    preparedPhotos.current = {};
    setFiles({});
    setPreviews({});
    setPreparing(0);
  }

  if (!editing) {
    return (
      <>
        <div className="flex justify-end mt-4 no-print">
          <button className="btn-primary" type="button" onClick={() => setEditing(true)}>
            Editar ficha
          </button>
        </div>
        <section className="card p-4 mt-4">
          <h2 className="font-semibold">Datos de la mascota</h2>
          <dl className="mt-3 text-sm space-y-1">
            <div>Sexo: {pet.sex === "MACHO" ? "Macho" : "Hembra"}</div>
            <div>
              Edad: {pet.ageYears} {pet.ageYears === 1 ? "año" : "años"}
            </div>
            <div>Color: {pet.color}</div>
            <div>Señas: {pet.marks}</div>
            <div>Esterilizado: {pet.sterilized ? "Sí" : "No"}</div>
            <div>Vacunas: {pet.vaccines}</div>
            <div>Microchip: {pet.microchip || "No registrado"}</div>
          </dl>
        </section>
        <section className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
          {PHOTO_SHOTS.map((shot) => {
            const photo = pet.photos.find((item) => item.shotType === shot.key);
            return (
              <figure key={shot.key} className="card p-2">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.filePath} alt={shot.label} className="w-full h-28 object-cover" />
                ) : null}
                <figcaption className="text-xs mt-1">{shot.label}</figcaption>
              </figure>
            );
          })}
        </section>
      </>
    );
  }

  return (
    <section className="card p-4 mt-4">
      <h2 className="font-semibold">Editar ficha</h2>
      <p className="text-sm text-ink-secondary mt-1">
        Puedes cambiar los datos y cada una de las fotos.
      </p>
      <Formik
        enableReinitialize
        initialValues={{
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          sex: pet.sex,
          ageYears: pet.ageYears,
          color: pet.color,
          marks: pet.marks,
          sterilized: pet.sterilized,
          vaccines: pet.vaccines,
          microchip: pet.microchip ?? "",
        }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          setSaving(true);
          try {
            const form = new FormData();
            Object.entries(values).forEach(([key, value]) => form.set(key, String(value)));
            const changedShots = PHOTO_SHOTS.filter((shot) => files[shot.key]);
            if (changedShots.length > 0) {
              const compressedPhotos = await withTimeout(
                Promise.all(
                  changedShots.map(async (shot) => {
                    const original = files[shot.key];
                    if (!original) {
                      throw new Error("No se pudo leer una de las fotos.");
                    }
                    const pending = preparedPhotos.current[shot.key] ?? compressImageFile(original);
                    preparedPhotos.current[shot.key] = pending;
                    return [shot.key, await pending] as const;
                  }),
                ),
                25000,
                "Las fotos tardaron demasiado en prepararse. Intenta de nuevo con JPG o PNG.",
              );
              for (const [key, compressed] of compressedPhotos) {
                form.set(key, compressed);
              }
            }
            const res = await withTimeout(
              fetch(`/api/pets/${pet.id}`, {
                method: "PATCH",
                body: form,
                credentials: "same-origin",
              }),
              45000,
              "El guardado tardó demasiado. Revisa tu conexión e inténtalo de nuevo.",
            );
            const payload = await res.text();
            let data: { ok?: boolean; error?: string } = {};
            try {
              data = payload ? (JSON.parse(payload) as { ok?: boolean; error?: string }) : {};
            } catch {
              data = {};
            }
            if (res.redirected || payload.includes("/login")) {
              showError("Tu sesión expiró. Vuelve a entrar y guarda la ficha otra vez.");
              return;
            }
            if (!res.ok || !data.ok) {
              showError(
                data.error ??
                  (res.status === 413
                    ? "Las fotos pesan demasiado. Intenta de nuevo con fotos más ligeras."
                    : "No se pudo guardar la ficha."),
              );
              return;
            }
            resetPhotos();
            setEditing(false);
            router.refresh();
          } catch (submitError) {
            showError(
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
            <ErrorMessage className="text-danger text-xs" name="ageYears" component="div" />
          </label>
          <label className="text-sm">
            Color
            <Field className="field mt-1" name="color" />
            <ErrorMessage className="text-danger text-xs" name="color" component="div" />
          </label>
          <label className="text-sm md:col-span-2">
            Señas particulares
            <Field className="field mt-1" name="marks" />
            <ErrorMessage className="text-danger text-xs" name="marks" component="div" />
          </label>
          <label className="text-sm md:col-span-2">
            Vacunas
            <Field className="field mt-1" name="vaccines" />
            <ErrorMessage className="text-danger text-xs" name="vaccines" component="div" />
          </label>
          <label className="text-sm">
            Microchip (opcional)
            <Field className="field mt-1" name="microchip" />
          </label>
          <label className="text-sm flex items-center gap-2 mt-6">
            <Field type="checkbox" name="sterilized" />
            Esterilizado
          </label>
          {PHOTO_SHOTS.map((shot) => {
            const current = pet.photos.find((item) => item.shotType === shot.key);
            const preview = previews[shot.key] || current?.filePath;
            return (
              <label key={shot.key} className="text-sm">
                Cambiar foto {shot.label}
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
                    if (!file) {
                      delete preparedPhotos.current[shot.key];
                      return;
                    }
                    setPreparing((count) => count + 1);
                    const pending = compressImageFile(file).finally(() => {
                      setPreparing((count) => Math.max(0, count - 1));
                    });
                    preparedPhotos.current[shot.key] = pending;
                    void pending.catch(() => {
                      delete preparedPhotos.current[shot.key];
                    });
                  }}
                />
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt={`Vista previa ${shot.label}`} className="pet-photo-preview" />
                ) : null}
              </label>
            );
          })}
          {error ? (
            <p ref={errorRef} className="text-danger text-sm md:col-span-2">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Guardando..." : preparing > 0 ? "Preparando fotos..." : "Guardar cambios"}
            </button>
            <button
              className="btn-secondary"
              type="button"
              disabled={saving}
              onClick={() => {
                resetPhotos();
                setError("");
                setEditing(false);
              }}
            >
              Cancelar
            </button>
          </div>
        </Form>
      </Formik>
    </section>
  );
}
