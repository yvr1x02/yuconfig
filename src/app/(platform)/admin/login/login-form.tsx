"use client";

import { useActionState } from "react";
import { buttonClass, inputClass } from "@/components/ui/form";
import { requestLoginLink, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLoginLink, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-enamel/30 bg-enamel/5 p-5">
        <p className="font-semibold">Controlla la posta</p>
        <p className="mt-1 text-sm text-ink-soft">
          Se l&apos;indirizzo è collegato a un sito, ti abbiamo mandato un link per entrare. Vale 15 minuti.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium">
          La tua email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          aria-invalid={state.status === "error" ? true : undefined}
          aria-describedby={state.status === "error" ? "email-error" : undefined}
        />
        {state.status === "error" && (
          <p id="email-error" className="text-sm text-alert">
            {state.message}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className={`${buttonClass.primary} w-full`}>
        {pending ? "Invio in corso…" : "Mandami il link"}
      </button>
    </form>
  );
}
