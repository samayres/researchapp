import type { TestModule, TestSummary } from "@/lib/tests/types";
import { fmtDate } from "./filename";

export type SessionRow = {
  id: string;
  test_id: string;
  client_id: string | null;
  config: any;
  result: any;
  notes: string | null;
  created_at: string;
};

export type ClientRow = {
  id: string;
  name: string | null;
  email: string | null;
  group_name: string | null;
  notes: string | null;
  created_at: string;
};

export function summarizeSession(
  session: SessionRow,
  testModule: TestModule | undefined,
): TestSummary {
  if (testModule) {
    return testModule.summarize(session.result, session.config);
  }
  return {
    score: "—",
    lines: [
      "(no summarizer for test " + session.test_id + ")",
      JSON.stringify(session.result, null, 2),
    ],
  };
}

export function buildSessionText(
  session: SessionRow,
  client: ClientRow | null,
  testModule: TestModule | undefined,
): string {
  const summary = summarizeSession(session, testModule);
  const lines = [
    "RESEARCH LAB — SESSION REPORT",
    "================================",
    "",
    "Date:    " + fmtDate(session.created_at),
    "Client:  " + (client ? client.name || "(unnamed)" : "(no client)"),
    "Test:    " + (testModule ? testModule.title : session.test_id),
    "Result:  " + summary.score,
    "",
    "--------------------------------",
    "Details",
    "--------------------------------",
    ...summary.lines,
  ];
  if (session.notes) {
    lines.push(
      "",
      "--------------------------------",
      "Researcher notes",
      "--------------------------------",
      session.notes,
    );
  }
  return lines.join("\n");
}

export function buildClientText(
  client: ClientRow,
  sessions: SessionRow[],
  modulesById: Map<string, TestModule>,
): string {
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
  const parts = [
    "RESEARCH LAB — CLIENT REPORT",
    "================================",
    "",
    "Client:  " + (client.name || "(unnamed)"),
    "Email:   " + (client.email || "—"),
    "Group:   " + (client.group_name || "—"),
    "Notes:   " + (client.notes || "—"),
    "Created: " + fmtDate(client.created_at),
    "",
    "Sessions: " + sorted.length,
    "",
  ];
  sorted.forEach((s, i) => {
    parts.push("================================");
    parts.push("Session " + (i + 1));
    parts.push("================================");
    parts.push(buildSessionText(s, client, modulesById.get(s.test_id)));
    parts.push("");
  });
  return parts.join("\n");
}
