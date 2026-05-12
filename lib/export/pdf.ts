"use client";

import type { TestModule } from "@/lib/tests/types";
import { fmtDate, makeFilename } from "./filename";
import {
  buildSessionText,
  summarizeSession,
  type SessionRow,
  type ClientRow,
} from "./text";

async function loadJsPDF() {
  const mod = await import("jspdf");
  return mod.jsPDF || (mod as any).default?.jsPDF || (mod as any).default;
}

function pdfLines(doc: any, lines: string[], y0: number, lh = 14): number {
  const margin = 56;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = y0;
  lines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, maxWidth);
    wrapped.forEach((w: string) => {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(w, margin, y);
      y += lh;
    });
  });
  return y;
}

export async function exportSessionAsPDF(
  session: SessionRow,
  client: ClientRow | null,
  testModule: TestModule | undefined,
) {
  const JsPDF = await loadJsPDF();
  const doc = new JsPDF({ unit: "pt", format: "letter" });
  const summary = summarizeSession(session, testModule);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Research Lab — Session Report", 56, 64);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  pdfLines(
    doc,
    [
      "",
      "Date:   " + fmtDate(session.created_at),
      "Client: " + (client ? client.name || "(unnamed)" : "(no client)"),
      "Test:   " + (testModule ? testModule.title : session.test_id),
      "Result: " + summary.score,
      "",
    ],
    84,
  );

  let y = 200;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Details", 56, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  y = pdfLines(doc, summary.lines, y);

  if (session.notes) {
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.text("Researcher notes", 56, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    pdfLines(doc, [session.notes], y);
  }

  doc.save(
    makeFilename("session", client?.name, session.test_id, session.created_at) + ".pdf",
  );
}

export async function exportClientAsPDF(
  client: ClientRow,
  sessions: SessionRow[],
  modulesById: Map<string, TestModule>,
) {
  const JsPDF = await loadJsPDF();
  const doc = new JsPDF({ unit: "pt", format: "letter" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Research Lab — Client Report", 56, 64);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  pdfLines(
    doc,
    [
      "",
      "Client:  " + (client.name || "(unnamed)"),
      "Email:   " + (client.email || "—"),
      "Group:   " + (client.group_name || "—"),
      "Created: " + fmtDate(client.created_at),
      "Notes:   " + (client.notes || "—"),
      "",
      "Sessions: " + sessions.length,
    ],
    84,
  );

  const sorted = [...sessions].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  sorted.forEach((s, idx) => {
    doc.addPage();
    const test = modulesById.get(s.test_id);
    const summary = summarizeSession(s, test);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Session " + (idx + 1) + " — " + (test ? test.title : s.test_id), 56, 64);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    let yy = pdfLines(
      doc,
      ["", "Date:   " + fmtDate(s.created_at), "Result: " + summary.score, ""],
      84,
    );
    doc.setFont("helvetica", "bold");
    doc.text("Details", 56, yy);
    yy += 16;
    doc.setFont("helvetica", "normal");
    yy = pdfLines(doc, summary.lines, yy);
    if (s.notes) {
      yy += 10;
      doc.setFont("helvetica", "bold");
      doc.text("Researcher notes", 56, yy);
      yy += 14;
      doc.setFont("helvetica", "normal");
      pdfLines(doc, [s.notes], yy);
    }
  });

  doc.save(makeFilename("client", client.name, "all", Date.now()) + ".pdf");
}

export function downloadText(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

// Re-export for convenience in client components.
export { buildSessionText };
