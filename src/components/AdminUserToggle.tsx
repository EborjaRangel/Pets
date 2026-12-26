"use client";

import { useRouter } from "next/navigation";

export function AdminUserToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  return (
    <button
      className="btn-secondary"
      type="button"
      onClick={async () => {
        await fetch(`/api/admin/users/${id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: !active }),
        });
        router.refresh();
      }}
    >
      {active ? "Desactivar" : "Activar"}
    </button>
  );
}
