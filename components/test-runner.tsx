"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getTestById } from "@/lib/tests/registry";
import { createSessionAction } from "@/lib/actions/sessions";

type Props = {
  testId: string;
  client: { id: string; name: string } | null;
};

export function TestRunner({ testId, client }: Props) {
  const router = useRouter();
  const test = getTestById(testId);
  const [config] = useState<any>(() => ({ ...(test?.defaultConfig || {}) }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!test) {
    return (
      <div className="bg-surface border border-border rounded-lg p-10 text-center">
        <h2 className="text-xl font-semibold mb-3">Test not found</h2>
        <button
          type="button"
          onClick={() => router.push("/menu")}
          className="px-4 py-2 rounded-md border border-border text-sm"
        >
          ← Back to menu
        </button>
      </div>
    );
  }

  const TestComponent = test.Component;

  async function onComplete(result: unknown) {
    setSaving(true);
    setError(null);
    const out = await createSessionAction({
      testId: test!.id,
      clientId: client?.id ?? null,
      config,
      result,
    });
    setSaving(false);
    if ("error" in out) {
      setError(out.error);
      return;
    }
    router.push("/session/" + out.id);
  }

  function onCancel() {
    if (confirm("Discard this test session?")) router.push("/menu");
  }

  return (
    <div className="space-y-3">
      <div className="text-xs text-muted">
        <a href="/menu" className="hover:underline">← Test library</a>
        {"  ·  "}
        Active client: {client ? client.name : "(none)"}
      </div>
      <div className="bg-surface border border-border rounded-lg p-5 min-h-72">
        <TestComponent
          config={config}
          client={client}
          onComplete={onComplete}
          onCancel={onCancel}
        />
      </div>
      {saving && <p className="text-muted text-sm">Saving session…</p>}
      {error && <p className="text-danger text-sm">{error}</p>}
    </div>
  );
}
