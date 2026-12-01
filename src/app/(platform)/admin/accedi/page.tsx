import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/platform/logo";
import { TokenForm } from "./token-form";

export const metadata: Metadata = { title: "Accesso", referrer: "no-referrer" };

export default function AccediPage(props: PageProps<"/admin/accedi">) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-sm space-y-8">
        <Logo />
        <h1 className="font-display text-5xl">Ci siamo quasi</h1>
        <Suspense fallback={null}>
          <Token searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Token({ searchParams }: Pick<PageProps<"/admin/accedi">, "searchParams">) {
  const { token } = await searchParams;
  return <TokenForm token={typeof token === "string" ? token : ""} />;
}
