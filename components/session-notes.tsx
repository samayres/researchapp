"use client";

import { useState, useTransition } from "react";
import { updateSessionNotes } from "@/lib/actions/sessions";

export function SessionNotes({ sessionId, initial }: { sessionId: string; initial: string }) {
  const [notes, setNotes] = useState(initial);
  const [pending, start] = useTransition();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  return (
    <div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm min-h-24"
        placeholder="Researcher notes — observations, follow-ups, biases…"
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-muted">
          {savedAt ? "Saved " + new Date(savedAt).toLocaleTimeString() : " "}
        </span>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            start(async () => {
              const r = await updateSessionNotes(sessionId, notes);
              if (!("error" in r)) setSavedAt(Date.now());
            });
          }}
          className="px-3 py-1.5 rounded-md border border-border text-sm hover:bg-surface2 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save notes"}
        </button>
      </div>
    </div>
  );
}
