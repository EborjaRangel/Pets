"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { APP_NAME } from "@/lib/app";

type AppChromeProps = {
  signedIn: boolean;
  name?: string | null;
  role?: string;
  signOut?: ReactNode;
  children: ReactNode;
};

type NavItem = { href: string; label: string };

function navItems(signedIn: boolean, role?: string): NavItem[] {
  if (!signedIn) {
    return [
      { href: "/", label: "Inicio" },
      { href: "/login", label: "Entrar" },
      { href: "/registro", label: "Registrarme" },
    ];
  }
  const items = [{ href: "/panel", label: "Inicio" }];
  if (role === "DUENO") items.push({ href: "/mascotas/nueva", label: "Registrar mascota" });
  items.push({ href: "/alertas", label: "Alertas de extravío" });
  if (role === "DUENO") items.push({ href: "/extravio", label: "Reportar pérdida" });
  if (role === "DUENO") items.push({ href: "/fallecio", label: "Falleció mi mascota" });
  if (role === "ADMIN") {
    items.push(
      { href: "/admin/usuarios", label: "Usuarios" },
      { href: "/admin/mascotas", label: "Padrón" },
      { href: "/admin/alertas", label: "Alertas" },
    );
  }
  return items;
}

function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/panel") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  items,
  variant,
  onNavigate,
}: {
  items: NavItem[];
  variant: "bar" | "menu";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className={variant === "bar" ? "app-navbar-links" : "flex flex-col gap-1"} aria-label="Principal">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const className =
          variant === "bar"
            ? `app-navbar-link${active ? " is-active" : ""}`
            : `px-2 py-2 ${active ? "bg-surface-soft font-semibold text-outlook" : "hover:bg-surface-soft"}`;
        return (
          <Link key={item.href} href={item.href} onClick={onNavigate} className={className}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppChrome({ signedIn, name, role, signOut, children }: AppChromeProps) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const items = navItems(signedIn, role);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-bg flex flex-col">
      <header className="app-header app-navbar bg-outlook text-white no-print">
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
              <span className="block font-semibold tracking-wide truncate">{APP_NAME}</span>
              <span className="hidden sm:block text-xs text-white/85 truncate">
                Alcaldía Coyoacán · registro municipal
              </span>
            </span>
          </Link>
          <NavLinks items={items} variant="bar" />
          <div className="flex items-center gap-2 sm:gap-3 text-sm min-w-0">
            {signedIn ? (
              <span className="hidden lg:inline truncate max-w-[12rem]">{name}</span>
            ) : null}
            {signedIn ? <div className="hidden md:block">{signOut}</div> : null}
            <button
              className="md:hidden border border-white/40 px-3 py-1"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuPath((current) => (current === pathname ? null : pathname))}
            >
              {menuOpen ? "Cerrar" : "Menú"}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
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
            {signedIn ? <p className="px-2 pb-2 text-ink-secondary truncate">{name}</p> : null}
            <NavLinks items={items} variant="menu" onNavigate={() => setMenuPath(null)} />
            {signedIn ? <div className="mt-4 px-2">{signOut}</div> : null}
          </aside>
        </div>
      ) : null}

      <main className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden p-4 sm:p-6">{children}</main>

      <footer className="app-footer no-print">
        <div className="app-footer-inner">
          <div>
            <p className="font-semibold">{APP_NAME}</p>
            <p className="text-sm text-ink-secondary mt-1">
              Servicio gratuito de registro y búsqueda de mascotas de la Alcaldía Coyoacán.
            </p>
          </div>
          <nav className="app-footer-links" aria-label="Pie de página">
            <Link href={signedIn ? "/panel" : "/"}>Inicio</Link>
            {signedIn ? <Link href="/alertas">Alertas de extravío</Link> : <Link href="/login">Entrar</Link>}
            {signedIn ? null : <Link href="/registro">Registrarme</Link>}
          </nav>
        </div>
        <p className="app-footer-copy">© 2026 {APP_NAME}</p>
      </footer>
    </div>
  );
}
