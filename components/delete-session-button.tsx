"use client";

import { useTransition } from "react";
import { deleteSessionAction } from "@/lib/actions/sessions";

export function DeleteSessionButton({
  sessionId,
  redirectTo,
}: {
  sessionId: string;
  redirectTo?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this session permanently?")) return;
        start(() => deleteSessionAction(sessionId, redirectTo));
      }}
      className="px-3 py-1.5 rounded-md border border-danger text-danger text-sm hover:bg-danger/10 disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete session"}
    </button>
  );
}
