import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AdminUserToggle } from "@/components/AdminUserToggle";

export default async function AdminUsuariosPage() {
  const admin = await requireAdmin();
  const users = await prisma.user.findMany({
    include: { profile: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="w-full">
      <h1 className="text-2xl font-semibold">Usuarios</h1>
      <div className="mt-4 grid gap-3 md:hidden">
        {users.map((user) => (
          <article key={user.id} className="card p-4 text-sm space-y-1">
            <h2 className="font-semibold break-words">{user.fullName}</h2>
            <p className="break-all">{user.email}</p>
            <p>CURP: {user.curp ?? "—"}</p>
            <p>Rol: {user.role}</p>
            <p>Colonia: {user.profile?.colonia ?? "—"}</p>
            <p>Inscripción: {user.voluntaryConsentAt ? "Confirmada" : "Pendiente"}</p>
            <div className="pt-2">
              {user.id === admin.id ? "Tu cuenta" : <AdminUserToggle id={user.id} active={user.active} />}
            </div>
          </article>
        ))}
      </div>
      <div className="card mt-4 table-wrap hidden md:block">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="bg-surface-soft text-left">
            <tr>
              <th className="p-2">Nombre</th>
              <th className="p-2">CURP</th>
              <th className="p-2">Correo</th>
              <th className="p-2">Rol</th>
              <th className="p-2">Colonia</th>
              <th className="p-2">Inscripción</th>
              <th className="p-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-line">
                <td className="p-2">{user.fullName}</td>
                <td className="p-2">{user.curp ?? "—"}</td>
                <td className="p-2">{user.email}</td>
                <td className="p-2">{user.role}</td>
                <td className="p-2">{user.profile?.colonia ?? "—"}</td>
                <td className="p-2">{user.voluntaryConsentAt ? "Confirmada" : "Pendiente"}</td>
                <td className="p-2">
                  {user.id === admin.id ? (
                    "Tu cuenta"
                  ) : (
                    <AdminUserToggle id={user.id} active={user.active} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
