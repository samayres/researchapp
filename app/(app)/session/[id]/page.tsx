import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/actions/sessions";
import { getClient } from "@/lib/actions/clients";
import { getTestById } from "@/lib/tests/registry";
import { summarizeSession } from "@/lib/export/text";
import { fmtDate } from "@/lib/export/filename";
import { ExportButtons } from "@/components/export-buttons";
import { SessionNotes } from "@/components/session-notes";
import { DeleteSessionButton } from "@/components/delete-session-button";

export default async function SessionPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession(params.id);
  if (!session) notFound();
  const test = getTestById(session.test_id);
  const client = session.client_id ? await getClient(session.client_id) : null;
  const summary = summarizeSession(session, test);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">
            {test ? test.title : session.test_id}
          </h1>
          <p className="text-muted mt-1">
            {client ? "Client: " + (client.name || "Unnamed") + " · " : "No client · "}
            {fmtDate(session.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons sessionRow={session} client={client} />
          <Link href="/menu" className="text-muted text-sm hover:text-text">
            ← Menu
          </Link>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5">
        <h2 className="text-lg font-semibold mb-3">Result: {summary.score}</h2>
        <pre className="whitespace-pre-wrap font-mono text-xs bg-surface2 p-3 rounded-md">
          {summary.lines.join("\n")}
        </pre>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5">
        <h3 className="text-sm font-semibold mb-2">Researcher notes</h3>
        <SessionNotes sessionId={session.id} initial={session.notes || ""} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DeleteSessionButton
          sessionId={session.id}
          redirectTo={client ? "/clients/" + client.id : "/menu"}
        />
        {client && (
          <Link
            href={"/clients/" + client.id}
            className="px-3 py-1.5 rounded-md border border-border text-sm hover:bg-surface2"
          >
            View all sessions for {client.name || "client"} →
          </Link>
        )}
      </div>
    </div>
  );
}
