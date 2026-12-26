import { prisma } from "@/lib/prisma";
import { createConsentToken } from "@/lib/consent";
import { consentEmail, sendMail } from "@/lib/mail";

export async function issueAndSendConsent(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("USUARIO_NO_ENCONTRADO");

  const consent = createConsentToken();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      consentTokenHash: consent.hash,
      consentTokenExpiresAt: consent.expiresAt,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const confirmUrl = `${baseUrl}/confirmar?token=${consent.token}`;
  const message = consentEmail(user.fullName, confirmUrl);
  await sendMail({ to: user.email, ...message });
}
