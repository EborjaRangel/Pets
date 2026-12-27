"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useState } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/app";

const schema = Yup.object({
  email: Yup.string().email("Correo inválido").required("El correo es obligatorio"),
});

export default function RecuperarPage() {
  const [error, setError] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");

  if (maskedEmail) {
    return (
      <div className="w-full max-w-md card page-card">
        <h1 className="text-2xl font-semibold">Recuperar contraseña</h1>
        <p className="mt-3">
          Se enviará un correo a <strong className="break-all">{maskedEmail}</strong>
        </p>
        <p className="text-sm text-ink-secondary mt-2">
          Abre el mensaje de {APP_NAME} y usa la opción para cambiar la contraseña.
        </p>
        <Link href="/login" className="text-outlook text-sm mt-4 inline-block">
          Ir a entrar
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md card page-card">
      <h1 className="text-2xl font-semibold">Recuperar contraseña</h1>
      <p className="text-sm text-ink-secondary mt-1">
        Escribe el correo con el que te registraste en {APP_NAME}.
      </p>
      <Formik
        initialValues={{ email: "" }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          const res = await fetch("/api/password/forgot", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: values.email }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error ?? "No se pudo enviar el correo de recuperación.");
            return;
          }
          setMaskedEmail(String(data.maskedEmail ?? ""));
        }}
      >
        <Form className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            Correo
            <Field className="field mt-1" name="email" type="email" />
            <ErrorMessage className="text-danger text-xs" name="email" component="div" />
          </label>
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <button className="btn-primary" type="submit">
            Enviar correo
          </button>
        </Form>
      </Formik>
      <Link href="/login" className="text-outlook text-sm mt-4 inline-block">
        Ir a entrar
      </Link>
    </div>
  );
}
