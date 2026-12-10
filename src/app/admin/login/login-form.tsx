"use client";

import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { useActionState, useState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="mt-8 space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-semibold text-ink">
          Mot de passe
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus
            aria-invalid={Boolean(state?.error)}
            aria-describedby={state?.error ? "login-error" : undefined}
            className="h-12 w-full rounded-xl border border-line bg-white pr-12 pl-10 text-ink focus:border-basil-500 focus:ring-4 focus:ring-basil-100 focus:outline-none aria-invalid:border-tomato-500"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-ink/5"
            aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {state?.error && (
          <p id="login-error" role="alert" className="text-sm font-medium text-tomato-600">
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className="btn btn-basil h-12 w-full text-base">
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Se connecter
      </button>
    </form>
  );
}
