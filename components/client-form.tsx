"use client";

import { useFormState, useFormStatus } from "react-dom";
import {
  createClientAction,
  updateClientAction,
  deleteClientAction,
  type SaveClientState,
  type ClientRow,
} from "@/lib/actions/clients";

export function ClientForm({ client }: { client?: ClientRow | null }) {
  const isNew = !client;

  const action: (prev: SaveClientState, fd: FormData) => Promise<SaveClientState> = isNew
    ? createClientAction
    : updateClientAction.bind(null, client!.id);

  const [state, formAction] = useFormState<SaveClientState, FormData>(action, null);

  return (
    <form action={formAction} className="bg-surface border border-border rounded-lg p-5 space-y-4">
      <Field label="Name *" name="name" defaultValue={client?.name} required />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Email" name="email" type="email" defaultValue={client?.email || ""} />
        <Field label="Group / segment" name="group_name" defaultValue={client?.group_name || ""} placeholder="e.g. Power users" />
      </div>
      <div>
        <label className="block text-xs text-muted mb-1">Notes</label>
        <textarea
          name="notes"
          defaultValue={client?.notes || ""}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-24"
          placeholder="Demographics, recruiting context, consent details…"
        />
      </div>
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <div className="flex items-center gap-3">
        <SubmitButton isNew={isNew} />
        {!isNew && client && (
          <button
            type="button"
            onClick={async () => {
              if (confirm("Delete this client and all their sessions?")) {
                await deleteClientAction(client.id);
              }
            }}
            className="px-4 py-2 rounded-md border border-danger text-danger text-sm hover:bg-danger/10"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs text-muted mb-1">{label}</label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue || ""}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
      />
    </div>
  );
}

function SubmitButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium disabled:opacity-50"
    >
      {pending ? "Saving…" : isNew ? "Create client" : "Save changes"}
    </button>
  );
}
