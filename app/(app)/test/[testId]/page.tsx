import { notFound } from "next/navigation";
import { TestRunner } from "@/components/test-runner";
import { getTestById } from "@/lib/tests/registry";
import { createClient as createSupabase } from "@/lib/supabase/server";
import { getActiveClientId } from "@/lib/active-client";

export default async function TestPage({
  params,
}: {
  params: { testId: string };
}) {
  const test = getTestById(params.testId);
  if (!test) notFound();

  const activeId = getActiveClientId();
  let client: { id: string; name: string } | null = null;
  if (activeId) {
    const supabase = createSupabase();
    const { data } = await supabase
      .from("clients")
      .select("id, name")
      .eq("id", activeId)
      .maybeSingle();
    if (data) client = { id: data.id, name: data.name };
  }

  return <TestRunner testId={params.testId} client={client} />;
}
