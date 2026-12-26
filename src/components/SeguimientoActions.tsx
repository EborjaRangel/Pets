"use client";

import { useRouter } from "next/navigation";

export function SeguimientoActions({ alertId }: { alertId: string }) {
  const router = useRouter();

  async function update(status: string) {
    await fetch(`/api/alerts/${alertId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note: `Estado actualizado a ${status}` }),
    });
    router.refresh();
  }

  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-2 mt-4 no-print">
      <button className="btn-primary w-full sm:w-auto" type="button" onClick={() => update("RECUPERADA")}>
        Marcar recuperada
      </button>
      <button className="btn-secondary w-full sm:w-auto" type="button" onClick={() => update("CERRADA")}>
        Cerrar alerta
      </button>
    </div>
  );
}
