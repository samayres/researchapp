import Link from "next/link";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/actions/clients";
import { listSessions } from "@/lib/actions/sessions";
import { getActiveClientId } from "@/lib/active-client";
import { SetActiveButton } from "@/components/set-active-button";
import { ExportButtons } from "@/components/export-buttons";
import { tests } from "@/lib/tests/registry";
import { summarizeSession } from "@/lib/export/text";
import { fmtShortDate } from "@/lib/export/filename";

export default async function ClientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const client = await getClient(params.id);
  if (!client) notFound();

  const sessions = await listSessions({ clientId: params.id });
  const activeId = getActiveClientId();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{client.name || "(unnamed)"}</h1>
          <p className="text-muted mt-1">
            {[
              client.email,
              client.group_name,
              "Created " + fmtShortDate(client.created_at),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SetActiveButton clientId={client.id} isActive={activeId === client.id} />
          <Link
            href={"/clients/" + client.id + "/edit"}
            className="px-3 py-1.5 rounded-md border border-border text-xs hover:bg-surface2"
          >
            Edit
          </Link>
          <Link href="/clients" className="text-muted text-xs hover:text-text">
            ← All
          </Link>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sessions</h2>
          <div className="flex items-center gap-2">
            <Link
              href="/menu"
              className="px-3 py-1.5 rounded-md border border-border text-xs hover:bg-surface2"
            >
              + Run a test
            </Link>
            {sessions.length > 0 && (
              <ExportButtons clientReport={{ client, sessions }} />
            )}
          </div>
        </div>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <p>No sessions yet for this client.</p>
            <Link
              href="/menu"
              className="mt-3 inline-block px-4 py-2 rounded-md bg-accent text-white text-sm font-medium"
            >
              Run a test →
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface2 text-muted text-xs uppercase">
                <tr>
                  <th className="text-left px-3 py-2">Date</th>
                  <th className="text-left px-3 py-2">Test</th>
                  <th className="text-left px-3 py-2">Result</th>
                  <th className="text-right px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const test = tests.find((t) => t.id === s.test_id);
                  const summary = summarizeSession(s, test);
                  return (
                    <tr key={s.id} className="border-t border-border">
                      <td className="px-3 py-2.5">{fmtShortDate(s.created_at)}</td>
                      <td className="px-3 py-2.5">
                        <Link href={"/session/" + s.id} className="hover:underline">
                          {test ? test.icon + " " + test.title : s.test_id}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5">{summary.score}</td>
                      <td className="px-3 py-2.5 text-right">
                        <ExportButtons sessionRow={s} client={client} compact />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {client.notes && (
        <div className="bg-surface border border-border rounded-lg p-5">
          <h3 className="text-sm font-semibold mb-2">Notes</h3>
          <p className="whitespace-pre-wrap text-muted text-sm">{client.notes}</p>
        </div>
      )}
    </div>
  );
}
