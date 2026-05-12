import { tests } from "@/lib/tests/registry";

export const metadata = { title: "About · Research Lab" };

export default function AboutPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-semibold">About Research Lab</h1>
      <p className="text-muted">
        A modular UX research toolkit on Next.js + Supabase. Auth, shared storage, and a clean
        plugin architecture for adding new tests.
      </p>

      <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold mb-1">How it works</h3>
          <p className="text-muted text-sm">
            Each test is a self-contained TypeScript module that registers itself in
            <code className="bg-surface2 px-1 rounded ml-1 mr-1">lib/tests/registry.ts</code>.
            Sessions live in your Supabase Postgres database with row-level security so users
            only see their own data.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-2">Registered tests ({tests.length})</h3>
          <ul className="space-y-1 text-sm">
            {tests.map((t) => (
              <li key={t.id}>
                <strong>{t.icon} {t.title}</strong>
                <span className="text-muted"> — {t.shortDesc}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-1">Adding a new test</h3>
          <p className="text-muted text-sm">
            Drop a new <code className="bg-surface2 px-1 rounded">.tsx</code> file in
            <code className="bg-surface2 px-1 rounded ml-1 mr-1">lib/tests/</code>, export a
            default <code className="bg-surface2 px-1 rounded">TestModule</code>, then register
            it in <code className="bg-surface2 px-1 rounded">registry.ts</code>. See README for
            the full interface.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-1">Data &amp; privacy</h3>
          <p className="text-muted text-sm">
            Each researcher only sees their own clients and sessions, enforced by Supabase RLS
            policies. PDF export runs client-side via jsPDF — no backend rendering.
          </p>
        </div>
      </div>
    </div>
  );
}
