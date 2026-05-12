"use client";

import { useState } from "react";
import { tests } from "@/lib/tests/registry";
import {
  buildSessionText,
  buildClientText,
  type SessionRow,
  type ClientRow,
} from "@/lib/export/text";
import { makeFilename } from "@/lib/export/filename";
import { exportSessionAsPDF, exportClientAsPDF, downloadText } from "@/lib/export/pdf";

const modulesById = new Map(tests.map((t) => [t.id, t]));

type Props = {
  sessionRow?: SessionRow;
  client?: ClientRow | null;
  clientReport?: { client: ClientRow; sessions: SessionRow[] };
  compact?: boolean;
};

export function ExportButtons({ sessionRow, client, clientReport, compact }: Props) {
  const [busy, setBusy] = useState<"" | "pdf" | "txt">("");

  if (sessionRow) {
    return (
      <div className="inline-flex gap-1.5">
        <button
          type="button"
          disabled={!!busy}
          onClick={async () => {
            try {
              setBusy("pdf");
              await exportSessionAsPDF(
                sessionRow,
                client || null,
                modulesById.get(sessionRow.test_id),
              );
            } finally {
              setBusy("");
            }
          }}
          className={btn(compact, true)}
        >
          {busy === "pdf" ? "…" : "PDF"}
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={() => {
            const text = buildSessionText(
              sessionRow,
              client || null,
              modulesById.get(sessionRow.test_id),
            );
            const fn =
              makeFilename(
                "session",
                client?.name,
                sessionRow.test_id,
                sessionRow.created_at,
              ) + ".txt";
            downloadText(fn, text);
          }}
          className={btn(compact, false)}
        >
          TXT
        </button>
      </div>
    );
  }

  if (clientReport) {
    return (
      <div className="inline-flex gap-1.5">
        <button
          type="button"
          disabled={!!busy}
          onClick={async () => {
            try {
              setBusy("pdf");
              await exportClientAsPDF(
                clientReport.client,
                clientReport.sessions,
                modulesById,
              );
            } finally {
              setBusy("");
            }
          }}
          className={btn(false, true)}
        >
          {busy === "pdf" ? "…" : "Export all (PDF)"}
        </button>
        <button
          type="button"
          onClick={() => {
            const text = buildClientText(
              clientReport.client,
              clientReport.sessions,
              modulesById,
            );
            const fn =
              makeFilename("client", clientReport.client.name, "all", Date.now()) +
              ".txt";
            downloadText(fn, text);
          }}
          className={btn(false, false)}
        >
          Export all (TXT)
        </button>
      </div>
    );
  }

  return null;
}

function btn(compact: boolean | undefined, primary: boolean) {
  const size = compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";
  return (
    "rounded-md border " +
    size +
    " " +
    (primary
      ? "border-accent text-accent hover:bg-accentSoft"
      : "border-border text-muted hover:bg-surface2 hover:text-text")
  );
}
