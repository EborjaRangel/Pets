import { prisma } from "@/lib/prisma";
import { resetPasswordEmail, sendMail } from "@/lib/mail";
import { createResetToken } from "@/lib/password-reset";

export async function issueAndSendPasswordReset(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("USUARIO_NO_ENCONTRADO");

  const reset = createResetToken();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetTokenHash: reset.hash,
      resetTokenExpiresAt: reset.expiresAt,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const resetUrl = `${baseUrl}/recuperar/cambiar?token=${reset.token}`;
  const message = resetPasswordEmail(user.fullName, resetUrl);
  await sendMail({ to: user.email, ...message });
}
