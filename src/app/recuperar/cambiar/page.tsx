"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const schema = Yup.object({
  password: Yup.string().min(8, "Mínimo 8 caracteres").required("La contraseña es obligatoria"),
  confirmPassword: Yup.string()
    .required("Confirma la contraseña")
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden"),
});

function CambiarPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="w-full max-w-md card page-card">
        <h1 className="text-2xl font-semibold">Cambiar contraseña</h1>
        <p className="mt-2 text-danger">El enlace de recuperación no es válido.</p>
        <Link href="/recuperar" className="text-outlook text-sm mt-4 inline-block">
          Pedir un nuevo correo
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md card page-card">
      <h1 className="text-2xl font-semibold">Cambiar contraseña</h1>
      <p className="text-sm text-ink-secondary mt-1">
        Escribe la nueva contraseña y verifícala. Deben coincidir.
      </p>
      <Formik
        initialValues={{ password: "", confirmPassword: "" }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          const res = await fetch("/api/password/reset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token,
              password: values.password,
              confirmPassword: values.confirmPassword,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo cambiar la contraseña.");
            return;
          }
          router.push("/login?clave=actualizada");
          router.refresh();
        }}
      >
        <Form className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            Nueva contraseña
            <Field className="field mt-1" name="password" type="password" />
            <ErrorMessage className="text-danger text-xs" name="password" component="div" />
          </label>
          <label className="text-sm">
            Verificar contraseña
            <Field className="field mt-1" name="confirmPassword" type="password" />
            <ErrorMessage className="text-danger text-xs" name="confirmPassword" component="div" />
          </label>
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <button className="btn-primary" type="submit">
            Guardar contraseña
          </button>
        </Form>
      </Formik>
    </div>
  );
}

export default function CambiarPasswordPage() {
  return (
    <Suspense>
      <CambiarPasswordForm />
    </Suspense>
  );
}
