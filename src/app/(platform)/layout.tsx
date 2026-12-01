import type { Metadata } from "next";
import { env } from "@/lib/env";
import "@/styles/fonts";
import "@/styles/platform.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl()),
  title: {
    default: "YuConfig — siti per ristoranti e negozi",
    template: "%s · YuConfig",
  },
  description:
    "Siti web per attività locali: menù, orari con “aperto ora”, italiano e inglese, e un pannello per aggiornarli dal telefono.",
};

export default function PlatformRootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it">
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
