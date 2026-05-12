"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabase } from "@/lib/supabase/server";
import type { SessionRow } from "@/lib/export/text";

export async function listSessions(opts: { clientId?: string } = {}): Promise<SessionRow[]> {
  const supabase = createSupabase();
  let q = supabase.from("sessions").select("*").order("created_at", { ascending: false });
  if (opts.clientId) q = q.eq("client_id", opts.clientId);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as SessionRow[];
}

export async function getSession(id: string): Promise<SessionRow | null> {
  const supabase = createSupabase();
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SessionRow | null) || null;
}

export async function createSessionAction(input: {
  testId: string;
  clientId: string | null;
  config: Record<string, unknown>;
  result: unknown;
}): Promise<{ id: string } | { error: string }> {
  const supabase = createSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      owner_id: user.id,
      test_id: input.testId,
      client_id: input.clientId,
      config: input.config,
      result: input.result,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/menu");
  if (input.clientId) revalidatePath("/clients/" + input.clientId);
  return { id: data.id };
}

export async function updateSessionNotes(id: string, notes: string) {
  const supabase = createSupabase();
  const { error } = await supabase.from("sessions").update({ notes }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/session/" + id);
  return { ok: true };
}

export async function deleteSessionAction(id: string, redirectTo?: string) {
  const supabase = createSupabase();
  const { error } = await supabase.from("sessions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/menu");
  if (redirectTo) redirect(redirectTo);
}
