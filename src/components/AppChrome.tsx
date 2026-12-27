"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type AppChromeProps = {
  signedIn: boolean;
  name?: string | null;
  role?: string;
  signOut?: ReactNode;
  children: ReactNode;
};

function navItems(role?: string) {
  const items = [{ href: "/panel", label: "Inicio" }];
  if (role === "DUENO") items.push({ href: "/mascotas/nueva", label: "Registrar mascota" });
  items.push({ href: "/alertas", label: "Alertas de extravío" });
  if (role === "DUENO") items.push({ href: "/extravio", label: "Reportar pérdida" });
  if (role === "DUENO") items.push({ href: "/fallecio", label: "Falleció mi mascota" });
  return items;
}

function adminItems() {
  return [
    { href: "/admin/usuarios", label: "Usuarios" },
    { href: "/admin/mascotas", label: "Padrón" },
    { href: "/admin/alertas", label: "Alertas" },
  ];
}

function NavLinks({
  role,
  onNavigate,
}: {
  role?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {navItems(role).map((item) => {
        const active = pathname === item.href || (item.href !== "/panel" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`px-2 py-2 ${active ? "bg-surface-soft font-semibold text-outlook" : "hover:bg-surface-soft"}`}
          >
            {item.label}
          </Link>
        );
      })}
      {role === "ADMIN" ? (
        <>
          <div className="mt-3 px-2 text-xs uppercase text-ink-secondary">Alcaldía</div>
          {adminItems().map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`px-2 py-2 ${active ? "bg-surface-soft font-semibold text-outlook" : "hover:bg-surface-soft"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </>
      ) : null}
    </nav>
  );
}

export function AppChrome({ signedIn, name, role, signOut, children }: AppChromeProps) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-bg">
      <header className="app-header bg-outlook text-white no-print">
        <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2">
          <Link href={signedIn ? "/panel" : "/"} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="logo-dog-wrap shrink-0">
              <Image
                src="/logo-perro-cara.png"
                alt="Carita del perro"
                width={52}
                height={52}
                className="logo-dog"
                preload
              />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold tracking-wide truncate">PetLink</span>
              <span className="hidden sm:block text-xs text-white/85 truncate">
                Alcaldía Coyoacán · registro municipal
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 text-sm min-w-0">
            {signedIn ? (
              <>
                <span className="hidden sm:inline truncate max-w-[12rem] md:max-w-xs">{name}</span>
                <div className="hidden sm:block">{signOut}</div>
                <button
                  className="md:hidden border border-white/40 px-3 py-1"
                  type="button"
                  aria-expanded={menuOpen}
                  aria-controls="mobile-nav"
                  onClick={() => setMenuPath((current) => (current === pathname ? null : pathname))}
                >
                  {menuOpen ? "Cerrar" : "Menú"}
                </button>
              </>
            ) : (
              <>
                <Link href="/login">Entrar</Link>
                <Link href="/registro">Registrarme</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {signedIn && menuOpen ? (
        <div className="md:hidden fixed inset-0 z-40 no-print">
          <button
            className="absolute inset-0 bg-black/40"
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuPath(null)}
          />
          <aside
            id="mobile-nav"
            className="absolute right-0 top-[var(--header-h)] bottom-0 w-[min(18rem,86vw)] bg-surface border-l border-line p-3 text-sm overflow-y-auto"
          >
            <p className="px-2 pb-2 text-ink-secondary truncate">{name}</p>
            <NavLinks role={role} onNavigate={() => setMenuPath(null)} />
            <div className="mt-4 px-2">{signOut}</div>
          </aside>
        </div>
      ) : null}

      <div className="flex w-full max-w-full min-h-[calc(100vh-var(--header-h))]">
        {signedIn ? (
          <aside className="hidden md:block w-56 shrink-0 bg-surface border-r border-line p-3 text-sm no-print">
            <NavLinks role={role} />
          </aside>
        ) : null}
        <main className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
