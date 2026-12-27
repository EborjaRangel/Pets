export function formatSightingDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Mexico_City",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function formatDateOnly(value: Date | string) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function alertRecoveryAt(alert: {
  status: string;
  recoveredAt: Date | null;
  updatedAt: Date;
}) {
  if (alert.recoveredAt) return alert.recoveredAt;
  if (alert.status === "RECUPERADA") return alert.updatedAt;
  return null;
}
