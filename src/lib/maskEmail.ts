export function maskEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const at = normalized.lastIndexOf("@");
  if (at <= 0 || at === normalized.length - 1) return normalized;

  const local = normalized.slice(0, at);
  const domain = normalized.slice(at + 1);
  const first = local[0] ?? "";
  const last = local[local.length - 1] ?? "";
  const stars = "*".repeat(Math.max(local.length - 2, 1));
  return `${first}${stars}${last}@${domain}`;
}
