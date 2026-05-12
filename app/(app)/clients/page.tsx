import Link from "next/link";
import { listClients } from "@/lib/actions/clients";
import { getActiveClientId } from "@/lib/active-client";
import { SetActiveButton } from "@/components/set-active-button";
import { fmtShortDate } from "@/lib/export/filename";

export const metadata = { title: "Clients · Research Lab" };

export default async function ClientsPage() {
  const clients = await listClients();
  const activeId = getActiveClientId();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Clients</h1>
          <p className="text-muted mt-1">Participants, groups, or products you're researching.</p>
        </div>
        <Link
          href="/clients/new"
          className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium"
        >
          + New client
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="bg-surface border border-border rounded-lg p-10 text-center space-y-3">
          <h3 className="text-lg font-medium">No clients yet</h3>
          <p className="text-muted">Create a client to associate test sessions with a person, group, or product.</p>
          <Link
            href="/clients/new"
            className="inline-block px-4 py-2 rounded-md bg-accent text-white text-sm font-medium"
          >
            + Add your first client
          </Link>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface2 text-muted text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-3 py-2">Name</th>
                <th className="text-left px-3 py-2">Email</th>
                <th className="text-left px-3 py-2">Sessions</th>
                <th className="text-left px-3 py-2">Last activity</th>
                <th className="text-right px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-t border-border hover:bg-surface2/40">
                  <td className="px-3 py-2.5">
                    <Link href={"/clients/" + c.id} className="font-medium hover:underline">
                      {c.name || "(unnamed)"}
                    </Link>
                    {c.group_name && <div className="text-xs text-muted mt-0.5">{c.group_name}</div>}
                  </td>
                  <td className="px-3 py-2.5">{c.email || "—"}</td>
                  <td className="px-3 py-2.5">{c.session_count}</td>
                  <td className="px-3 py-2.5">
                    {c.last_session_at ? fmtShortDate(c.last_session_at) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <SetActiveButton clientId={c.id} isActive={activeId === c.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
