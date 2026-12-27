"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IneCamera } from "@/components/IneCamera";
import { MapboxMap } from "@/components/MapboxMap";
import { CURP_REGEX, birthDateFromCurp, isAdultBirthDate, normalizeCurp } from "@/lib/curp";
import { APP_NAME } from "@/lib/app";

type Colonia = { postalCode: string; name: string };

function coloniaKey(colonia: Colonia) {
  return `${colonia.postalCode}||${colonia.name}`;
}

function IneReadingDots() {
  return (
    <span className="ine-reading-dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export default function RegistroPage() {
  const router = useRouter();
  const [colonias, setColonias] = useState<Colonia[]>([]);
  const [error, setError] = useState("");
  const [ineMessage, setIneMessage] = useState("");
  const [ineBusy, setIneBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [ineFile, setIneFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const captureInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void fetch("/api/colonias")
      .then((r) => r.json())
      .then((data) => setColonias(data.colonias ?? []));
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function keepInePhoto(file: File) {
    setIneFile(file);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return URL.createObjectURL(file);
    });
    setIneMessage("");
    setError("");
    setCameraOpen(false);
  }

  async function readInePhoto(
    setFieldValue: (field: string, value: string) => Promise<unknown> | unknown,
  ) {
    if (!ineFile) {
      setError("Primero toma o elige una foto del frente de tu INE.");
      return;
    }
    setError("");
    setIneMessage("");
    setIneBusy(true);
    try {
      const body = new FormData();
      body.append("ine", ineFile);
      const res = await fetch("/api/ocr-ine", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo leer la INE.");
        return;
      }
      if (data.firstName) void setFieldValue("firstName", data.firstName);
      if (data.lastName) void setFieldValue("lastName", data.lastName);
      if (data.secondLastName) void setFieldValue("secondLastName", data.secondLastName);
      if (data.curp) void setFieldValue("curp", data.curp);
      if (data.birthDate) void setFieldValue("birthDate", data.birthDate);
      if (data.street) void setFieldValue("street", data.street);
      if (data.extNumber) void setFieldValue("extNumber", data.extNumber);
      if (data.coloniaKey) {
        void setFieldValue("coloniaKey", data.coloniaKey);
        void setFieldValue("colonia", data.colonia ?? "");
        void setFieldValue("postalCode", data.postalCode ?? "");
      }
      setIneMessage(data.warning ?? "Datos de la INE cargados.");
    } catch {
      setError("No se pudo leer la INE.");
    } finally {
      setIneBusy(false);
    }
  }

  const nameCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const colonia of colonias) {
      counts.set(colonia.name, (counts.get(colonia.name) ?? 0) + 1);
    }
    return counts;
  }, [colonias]);

  const schema = Yup.object({
    firstName: Yup.string().trim().required("El nombre es obligatorio"),
    lastName: Yup.string().trim().required("El primer apellido es obligatorio"),
    secondLastName: Yup.string().trim(),
    birthDate: Yup.string()
      .required("La fecha de nacimiento es obligatoria")
      .test("adult", "El dueño debe ser mayor de 18 años", (value) => Boolean(value && isAdultBirthDate(value))),
    curp: Yup.string()
      .required("El CURP es obligatorio")
      .test("format", "El CURP no es válido", (value) => CURP_REGEX.test(normalizeCurp(value ?? "")))
      .test("birth", "El CURP no coincide con la fecha de nacimiento", function (value) {
        const birthDate = this.parent.birthDate as string | undefined;
        if (!value || !birthDate) return true;
        return birthDateFromCurp(value) === birthDate;
      }),
    email: Yup.string().email("Correo inválido").required("El correo es obligatorio"),
    password: Yup.string().min(8, "Mínimo 8 caracteres").required("La contraseña es obligatoria"),
    confirmPassword: Yup.string()
      .required("Confirma la contraseña")
      .oneOf([Yup.ref("password")], "Las contraseñas no coinciden"),
    phone: Yup.string().min(10, "Teléfono a 10 dígitos").required("El teléfono es obligatorio"),
    street: Yup.string().required("La calle es obligatoria"),
    extNumber: Yup.string().required("El número es obligatorio"),
    coloniaKey: Yup.string().required("La colonia es obligatoria"),
    postalCode: Yup.string()
      .matches(/^04\d{3}$/, "El código postal debe ser de Coyoacán")
      .required("El código postal se asigna al elegir la colonia"),
    colonia: Yup.string().required("La colonia es obligatoria"),
  });

  return (
    <div className="w-full max-w-3xl card page-card">
      <h1 className="text-2xl font-semibold">Registro de dueño</h1>
      <p className="text-sm text-ink-secondary mt-1">{APP_NAME} · solo ciudadanos con domicilio en Coyoacán.</p>
      <Formik
        initialValues={{
          firstName: "",
          lastName: "",
          secondLastName: "",
          birthDate: "",
          curp: "",
          email: "",
          password: "",
          confirmPassword: "",
          phone: "",
          street: "",
          extNumber: "",
          coloniaKey: "",
          postalCode: "",
          colonia: "",
        }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          try {
            const payload = { ...values, curp: normalizeCurp(values.curp) };
            const geo = await fetch("/api/geocode", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            const geoData = await geo.json();
            if (!geo.ok) {
              setError(geoData.error ?? "No se pudo georreferenciar el domicilio.");
              return;
            }
            setCoords({ lat: geoData.lat, lng: geoData.lng });
            const res = await fetch("/api/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...payload, lat: geoData.lat, lng: geoData.lng }),
            });
            const data = await res.json();
            if (!res.ok) {
              setError(data.error ?? "No se pudo registrar.");
              return;
            }
            const next = new URLSearchParams({ email: values.email });
            if (data.warning) next.set("warning", data.warning);
            router.push(`/registro/revisa-correo?${next.toString()}`);
          } catch {
            setError("No se pudo registrar.");
          }
        }}
      >
        {({ setFieldValue }) => (
          <Form className="mt-4 grid md:grid-cols-2 gap-3">
            <div className="md:col-span-2 border border-line bg-surface-soft p-3">
              <p className="text-sm font-medium">Foto del frente de la INE</p>
              <p className="text-sm text-ink-secondary mt-1">
                Toma una foto de frente de tu credencial o elige una imagen de la INE que ya tengas guardada. Después pulsa Leer INE para obtener nombre, apellidos, CURP, domicilio y fecha de nacimiento.
              </p>
              <input
                ref={captureInputRef}
                className="hidden"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) keepInePhoto(file);
                }}
              />
              <input
                ref={galleryInputRef}
                className="hidden"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) keepInePhoto(file);
                }}
              />
              <div className="mt-3 w-full max-w-[240px] aspect-[1600/1010] overflow-hidden border border-line bg-white">
                {previewUrl ? (
                  // Preview local de la foto de la INE; no se guarda en el servidor.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt="Frente de la INE" className="h-full w-full object-contain" />
                ) : (
                  <div className="flex h-full items-center justify-center px-3 text-center text-xs text-ink-secondary">
                    Aún no hay foto del frente de la INE.
                  </div>
                )}
              </div>
              <div className="mt-3 flex flex-col sm:flex-row flex-wrap gap-2">
                <button
                  className="btn-secondary w-full sm:w-auto"
                  type="button"
                  disabled={ineBusy}
                  onClick={() => setCameraOpen(true)}
                >
                  {previewUrl ? "Volver a tomar foto" : "Tomar foto"}
                </button>
                <button
                  className="btn-secondary w-full sm:w-auto"
                  type="button"
                  disabled={ineBusy}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  {previewUrl ? "Elegir otra foto guardada" : "Elegir foto guardada"}
                </button>
                <button
                  className="btn-primary w-full sm:w-auto"
                  type="button"
                  disabled={!ineFile || ineBusy}
                  onClick={() => void readInePhoto(setFieldValue)}
                >
                  {ineBusy ? (
                    <>
                      Leyendo INE
                      <IneReadingDots />
                    </>
                  ) : (
                    "Leer INE"
                  )}
                </button>
              </div>
              {ineBusy ? (
                <p className="text-sm text-outlook mt-2" aria-live="polite">
                  Leyendo INE
                  <IneReadingDots />
                </p>
              ) : null}
              {ineMessage ? <p className="text-sm text-success mt-2">{ineMessage}</p> : null}
            </div>
            <label className="text-sm">
              Nombre
              <Field className="field mt-1" name="firstName" />
              <ErrorMessage className="text-danger text-xs" name="firstName" component="div" />
            </label>
            <label className="text-sm">
              Primer apellido
              <Field className="field mt-1" name="lastName" />
              <ErrorMessage className="text-danger text-xs" name="lastName" component="div" />
            </label>
            <label className="text-sm">
              Segundo apellido
              <Field className="field mt-1" name="secondLastName" />
              <ErrorMessage className="text-danger text-xs" name="secondLastName" component="div" />
            </label>
            <label className="text-sm">
              Fecha de nacimiento
              <Field className="field mt-1" name="birthDate" type="date" />
              <ErrorMessage className="text-danger text-xs" name="birthDate" component="div" />
            </label>
            <label className="text-sm md:col-span-2">
              CURP
              <Field className="field mt-1 uppercase" name="curp" maxLength={18} />
              <ErrorMessage className="text-danger text-xs" name="curp" component="div" />
            </label>
            {[
              ["email", "Correo", "email"],
              ["password", "Contraseña", "password"],
              ["confirmPassword", "Confirmar contraseña", "password"],
              ["phone", "Teléfono", "text"],
              ["street", "Calle", "text"],
              ["extNumber", "Número", "text"],
            ].map(([name, label, type]) => (
              <label key={name} className="text-sm">
                {label}
                <Field className="field mt-1" name={name} type={type} />
                <ErrorMessage className="text-danger text-xs" name={name} component="div" />
              </label>
            ))}
            <label className="text-sm">
              Colonia
              <Field
                as="select"
                className="field mt-1"
                name="coloniaKey"
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value;
                  const selected = colonias.find((colonia) => coloniaKey(colonia) === value);
                  void setFieldValue("coloniaKey", value);
                  void setFieldValue("colonia", selected?.name ?? "");
                  void setFieldValue("postalCode", selected?.postalCode ?? "");
                }}
              >
                <option value="">Selecciona</option>
                {colonias
                  .slice()
                  .sort((a, b) => a.name.localeCompare(b.name, "es"))
                  .map((colonia) => (
                    <option key={coloniaKey(colonia)} value={coloniaKey(colonia)}>
                      {(nameCounts.get(colonia.name) ?? 0) > 1
                        ? `${colonia.name} · ${colonia.postalCode}`
                        : colonia.name}
                    </option>
                  ))}
              </Field>
              <ErrorMessage className="text-danger text-xs" name="coloniaKey" component="div" />
            </label>
            <label className="text-sm">
              Código postal
              <Field className="field mt-1 bg-surface-soft" name="postalCode" readOnly />
              <ErrorMessage className="text-danger text-xs" name="postalCode" component="div" />
            </label>
            <div className="md:col-span-2">
              <p className="text-sm mb-2">Al registrar se georreferencia el domicilio en el mapa.</p>
              <MapboxMap markers={coords ? [{ ...coords, label: "Domicilio" }] : []} />
            </div>
            {error ? <p className="text-danger text-sm md:col-span-2">{error}</p> : null}
            <button className="btn-primary md:col-span-2" type="submit">
              Crear cuenta gratuita
            </button>
          </Form>
        )}
      </Formik>
      {cameraOpen ? (
        <IneCamera
          onClose={() => setCameraOpen(false)}
          onCapture={keepInePhoto}
          onFallback={() => {
            setCameraOpen(false);
            captureInputRef.current?.click();
          }}
          onPickSaved={() => {
            setCameraOpen(false);
            galleryInputRef.current?.click();
          }}
        />
      ) : null}
    </div>
  );
}
