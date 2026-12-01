"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buttonClass } from "@/components/ui/form";
import { signInWithToken, type LoginState } from "../actions";

/**
 * The link only opens this page: signing in needs a click. Email scanners that
 * prefetch links would otherwise burn the one-time token.
 */
export function TokenForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signInWithToken, { status: "idle" });
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.status === "error" && (
        <p role="alert" className="rounded-lg bg-alert/10 p-3 text-sm text-alert">
          {state.message}{" "}
          <Link href="/admin/login" className="font-semibold underline">
            Chiedi un nuovo link
          </Link>
        </p>
      )}
      <button type="submit" disabled={pending || !token} className={`${buttonClass.primary} w-full`}>
        {pending ? "Accesso…" : "Entra nel pannello"}
      </button>
    </form>
  );
}
