"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/app";

const schema = Yup.object({
  email: Yup.string().email("Correo inválido").required("El correo es obligatorio"),
  password: Yup.string().required("La contraseña es obligatoria"),
});

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const passwordUpdated = params.get("clave") === "actualizada";

  return (
    <div className="w-full max-w-md card page-card">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <p className="text-sm text-ink-secondary mt-1">{APP_NAME} · servicio gratuito de la Alcaldía Coyoacán.</p>
      {passwordUpdated ? (
        <p className="text-sm mt-3">Tu contraseña ya se actualizó. Ya puedes entrar.</p>
      ) : null}
      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={schema}
        onSubmit={async (values) => {
          setError("");
          const precheck = await fetch("/api/auth/precheck", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          const precheckData = await precheck.json();
          if (!precheck.ok) {
            setError(precheckData.error ?? "Correo o contraseña incorrectos.");
            return;
          }
          const result = await signIn("credentials", {
            email: values.email,
            password: values.password,
            redirect: false,
          });
          if (result?.error) {
            setError("Correo o contraseña incorrectos.");
            return;
          }
          router.push(params.get("callbackUrl") || "/panel");
          router.refresh();
        }}
      >
        <Form className="mt-4 flex flex-col gap-3">
          <label className="text-sm">
            Correo
            <Field className="field mt-1" name="email" type="email" />
            <ErrorMessage className="text-danger text-xs" name="email" component="div" />
          </label>
          <label className="text-sm">
            Contraseña
            <Field className="field mt-1" name="password" type="password" />
            <ErrorMessage className="text-danger text-xs" name="password" component="div" />
          </label>
          {error ? <p className="text-danger text-sm">{error}</p> : null}
          <Link href="/recuperar" className="text-outlook text-sm">
            Recuperar contraseña
          </Link>
          <button className="btn-primary" type="submit">
            Entrar
          </button>
        </Form>
      </Formik>
      <p className="text-xs text-ink-secondary mt-4 break-words">
        Demo: admin@coyoacan.gob.mx / Admin123! · ana@ejemplo.mx / Dueno123!
      </p>
      <Link href="/registro" className="text-outlook text-sm mt-2 inline-block font-bold">
        Crear cuenta
      </Link>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
