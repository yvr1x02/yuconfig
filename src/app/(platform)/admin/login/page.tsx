import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/platform/logo";
import { buttonClass } from "@/components/ui/form";
import { demoPanelEnabled } from "@/lib/env";
import { signInAsDemo } from "../actions";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Accedi" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-sm space-y-8">
        <Link href="/" aria-label="Torna alla home di YuConfig">
          <Logo />
        </Link>
        <div>
          <h1 className="font-display text-5xl">Entra nel pannello</h1>
          <p className="mt-2 text-ink-soft">Niente password: ti mandiamo un link via email.</p>
        </div>
        <LoginForm />
        {demoPanelEnabled() && (
          <div className="border-t border-ink/10 pt-6">
            <p className="text-sm text-ink-soft">
              Vuoi solo dare un&apos;occhiata? Entra nei siti dimostrativi: puoi provare tutto, ma le modifiche non
              vengono salvate.
            </p>
            <form action={signInAsDemo} className="mt-3">
              <button type="submit" className={`${buttonClass.secondary} w-full`}>
                Prova il pannello demo
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
