import type { Metadata, Viewport } from "next";
import { locale } from "next/root-params";
import { LOCALES } from "@/content/schema";
import "@/styles/fonts";
import "@/styles/sites.css";

export const metadata: Metadata = {
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export async function generateStaticParams() {
  return LOCALES.map((l) => ({ locale: l }));
}

/** Root layout for the websites of the businesses. */
export default async function SitesRootLayout({ children }: LayoutProps<"/t/[locale]">) {
  return (
    <html lang={await locale()}>
      <body>{children}</body>
    </html>
  );
}
