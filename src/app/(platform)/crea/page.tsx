import type { Metadata } from "next";
import { Configurator } from "@/components/configurator/configurator";

export const metadata: Metadata = {
  title: "Configuratore",
  description: "Scegli settore, stile e testi e guarda subito come sarebbe il sito della tua attività.",
};

export default function CreaPage() {
  return <Configurator contactUrl={process.env.NEXT_PUBLIC_CONTACT_URL} />;
}
