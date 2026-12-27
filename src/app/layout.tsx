import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { Providers } from "@/components/Providers";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = {
  title: APP_NAME,
  applicationName: APP_NAME,
  description: `${APP_NAME}: registro municipal gratuito de perros y gatos de la Alcaldía Coyoacán`,
  appleWebApp: {
    title: APP_NAME,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/logo-perro-cara.png", type: "image/png" },
    ],
    apple: "/logo-perro-cara.png",
    shortcut: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0078d4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
