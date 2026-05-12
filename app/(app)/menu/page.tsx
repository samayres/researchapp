import Link from "next/link";
import { tests } from "@/lib/tests/registry";
import { listSessions } from "@/lib/actions/sessions";
import { listClients } from "@/lib/actions/clients";
import { getActiveClientId } from "@/lib/active-client";
import { summarizeSession } from "@/lib/export/text";
import { fmtShortDate } from "@/lib/export/filename";

export const metadata = { title: "Menu · Research Lab" };

export default async function MenuPage() {
  const [recent, clients] = await Promise.all([listSessions(), listClients()]);
  const recentTop = recent.slice(0, 6);
  const activeId = getActiveClientId();
  const activeClient = clients.find((c) => c.id === activeId) || null;
  const clientsById = new Map(clients.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Test Library</h1>
          <p className="text-muted mt-1">
            Pick a UX research test. Results save against the active client.
          </p>
        </div>
        {activeClient ? (
          <span className="px-2.5 py-1 rounded-full bg-accentSoft text-accent text-xs font-medium self-start">
            Active: {activeClient.name}
          </span>
        ) : (
          <Link
            href="/clients"
            className="px-3 py-1.5 rounded-md border border-border text-sm hover:bg-surface2"
          >
            Pick an active client →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tests.map((t) => (
          <Link
            key={t.id}
            href={"/test/" + t.id}
            className="bg-surface border border-border rounded-lg p-5 hover:-translate-y-0.5 hover:border-accent hover:shadow-md transition flex flex-col gap-2"
          >
            <span className="text-2xl">{t.icon}</span>
            <span className="font-semibold">{t.title}</span>
            <span className="text-muted text-sm">{t.shortDesc}</span>
            <span className="flex flex-wrap gap-1.5 mt-1">
              {(t.tags || []).map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-full bg-surface2 text-muted text-xs">
                  {tag}
                </span>
              ))}
              {t.estMinutes && (
                <span className="px-2 py-0.5 rounded-full bg-accentSoft text-accent text-xs">
                  ~{t.estMinutes} min
                </span>
              )}
            </span>
          </Link>
        ))}
      </div>

      <div className="bg-surface border border-border rounded-lg p-5">
        <h3 className="text-sm font-semibold mb-3">Recent sessions</h3>
        {recentTop.length === 0 ? (
          <p className="text-muted text-sm">No sessions yet — pick a test above to get started.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-muted text-xs uppercase">
              <tr>
                <th className="text-left py-2">Date</th>
                <th className="text-left py-2">Client</th>
                <th className="text-left py-2">Test</th>
                <th className="text-left py-2">Result</th>
                <th className="text-right py-2"></th>
              </tr>
            </thead>
            <tbody>
              {recentTop.map((s) => {
                const test = tests.find((t) => t.id === s.test_id);
                const client = s.client_id ? clientsById.get(s.client_id) : null;
                const summary = summarizeSession(s, test);
                return (
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-2.5">{fmtShortDate(s.created_at)}</td>
                    <td className="py-2.5">{client ? client.name : "—"}</td>
                    <td className="py-2.5">
                      <Link href={"/session/" + s.id} className="hover:underline">
                        {test ? test.title : s.test_id}
                      </Link>
                    </td>
                    <td className="py-2.5">{summary.score}</td>
                    <td className="py-2.5 text-right text-muted">
                      <Link href={"/session/" + s.id}>View →</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
