"use client";

import { useFormState, useFormStatus } from "react-dom";
import { signInAction, type AuthState } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useFormState<AuthState, FormData>(signInAction, null);

  return (
    <form action={formAction} className="space-y-3 bg-surface border border-border rounded-lg p-5 shadow-sm">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="block text-xs text-muted mb-1">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-xs text-muted mb-1">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      {state?.error && (
        <p className="text-sm text-danger">{state.error}</p>
      )}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-md bg-accent text-white py-2 text-sm font-medium hover:opacity-95 disabled:opacity-60"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}
