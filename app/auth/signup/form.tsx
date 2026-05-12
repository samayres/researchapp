"use client";

import { useFormState, useFormStatus } from "react-dom";
import { signUpAction, type AuthState } from "../actions";

export function SignupForm() {
  const [state, formAction] = useFormState<AuthState, FormData>(signUpAction, null);

  return (
    <form action={formAction} className="space-y-3 bg-surface border border-border rounded-lg p-5 shadow-sm">
      <div>
        <label htmlFor="full_name" className="block text-xs text-muted mb-1">Name</label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          autoComplete="name"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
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
          minLength={6}
          autoComplete="new-password"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <SubmitButton />
      <p className="text-xs text-muted text-center">
        If your Supabase project requires email confirmation, check your inbox after submitting.
      </p>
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
      {pending ? "Creating…" : "Create account"}
    </button>
  );
}
