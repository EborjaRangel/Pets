import { mkdir, writeFile } from "fs/promises";
import path from "path";
import dns from "node:dns";
import nodemailer from "nodemailer";
import { APP_NAME } from "@/lib/app";

dns.setDefaultResultOrder("ipv4first");

type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

async function saveDevCopy(input: MailInput) {
  const dir = path.join(process.cwd(), "storage", "mail-outbox");
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const safeTo = input.to.replace(/[^a-z0-9@._-]/gi, "_");
  await writeFile(
    path.join(dir, `${stamp}-${safeTo}.html`),
    `<p><strong>Para:</strong> ${input.to}</p><p><strong>Asunto:</strong> ${input.subject}</p>${input.html}`,
    "utf8",
  );
}

export async function sendMail(input: MailInput) {
  try {
    await saveDevCopy(input);
  } catch {
    // En Vercel el disco es de solo lectura; el correo sale por SMTP.
  }

  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;
  if (!host || !user || !pass || !from) {
    throw new Error("SMTP_NO_CONFIGURADO");
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  let connectHost = host;
  try {
    const resolved = await dns.promises.lookup(host, { family: 4 });
    connectHost = resolved.address;
  } catch {
    connectHost = host;
  }

  const transporter = nodemailer.createTransport({
    host: connectHost,
    port,
    secure: port === 465,
    tls: { servername: host },
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });
}

export function consentEmail(fullName: string, confirmUrl: string) {
  const subject = `Confirma tu inscripción voluntaria · ${APP_NAME}`;
  const text = [
    `Hola, ${fullName}.`,
    `Recibimos tu registro en ${APP_NAME}, el programa municipal de mascotas de la Alcaldía Coyoacán.`,
    "Para activar tu cuenta debes confirmar que te inscribiste de manera voluntaria:",
    confirmUrl,
    "Si tú no solicitaste este registro, ignora este mensaje.",
    "Advertencia: este es un correo NoReply. No respondas a este mensaje.",
  ].join("\n\n");
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;color:#242424;line-height:1.5">
      <p>Hola, ${fullName}.</p>
      <p>Recibimos tu registro en ${APP_NAME}, el programa municipal gratuito de mascotas de la Alcaldía Coyoacán.</p>
      <p>Para activar tu cuenta debes abrir el enlace y confirmar que te inscribiste de manera voluntaria.</p>
      <p><a href="${confirmUrl}" style="background:#0078d4;color:#fff;padding:10px 16px;text-decoration:none;display:inline-block">Confirmar inscripción voluntaria</a></p>
      <p>Si el botón no abre, copia este enlace:<br>${confirmUrl}</p>
      <p>Si tú no solicitaste este registro, ignora este mensaje.</p>
      <p><strong>Advertencia:</strong> este es un correo NoReply. No respondas a este mensaje.</p>
    </div>
  `;
  return { subject, html, text };
}

export function resetPasswordEmail(fullName: string, resetUrl: string) {
  const subject = `Recupera tu contraseña · ${APP_NAME}`;
  const text = [
    `Hola, ${fullName}.`,
    `Recibimos una solicitud para recuperar la contraseña de tu cuenta en ${APP_NAME}.`,
    "Para cambiar la contraseña abre este enlace:",
    resetUrl,
    "Si tú no pediste este cambio, ignora este mensaje.",
    "Advertencia: este es un correo NoReply. No respondas a este mensaje.",
  ].join("\n\n");
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;color:#242424;line-height:1.5">
      <p>Hola, ${fullName}.</p>
      <p>Recibimos una solicitud para recuperar la contraseña de tu cuenta en ${APP_NAME}.</p>
      <p>Pulsa el botón para cambiar la contraseña. Tendrás que escribirla dos veces.</p>
      <p><a href="${resetUrl}" style="background:#0078d4;color:#fff;padding:10px 16px;text-decoration:none;display:inline-block">Cambiar contraseña</a></p>
      <p>Si el botón no abre, copia este enlace:<br>${resetUrl}</p>
      <p>Si tú no pediste este cambio, ignora este mensaje.</p>
      <p><strong>Advertencia:</strong> este es un correo NoReply. No respondas a este mensaje.</p>
    </div>
  `;
  return { subject, html, text };
}
