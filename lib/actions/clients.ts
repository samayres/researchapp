"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabase } from "@/lib/supabase/server";
import { setActiveClientCookie } from "@/lib/active-client";

export type ClientInput = {
  name: string;
  email?: string | null;
  group_name?: string | null;
  notes?: string | null;
};

export type ClientRow = {
  id: string;
  owner_id: string;
  name: string;
  email: string | null;
  group_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ClientSummaryRow = ClientRow & {
  session_count: number;
  last_session_at: string | null;
};

export async function listClients(): Promise<ClientSummaryRow[]> {
  const supabase = createSupabase();
  const { data, error } = await supabase
    .from("client_summary")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as ClientSummaryRow[];
}

export async function getClient(id: string): Promise<ClientRow | null> {
  const supabase = createSupabase();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as ClientRow | null;
}

async function getOwnerId() {
  const supabase = createSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export type SaveClientState = { error?: string } | null;

export async function createClientAction(
  _prev: SaveClientState,
  formData: FormData,
): Promise<SaveClientState> {
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Name is required." };

  const supabase = createSupabase();
  const ownerId = await getOwnerId();
  const { data, error } = await supabase
    .from("clients")
    .insert({
      owner_id: ownerId,
      name,
      email: stringOrNull(formData.get("email")),
      group_name: stringOrNull(formData.get("group_name")),
      notes: stringOrNull(formData.get("notes")),
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  setActiveClientCookie(data.id);
  revalidatePath("/clients");
  redirect("/clients/" + data.id);
}

export async function updateClientAction(
  id: string,
  _prev: SaveClientState,
  formData: FormData,
): Promise<SaveClientState> {
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Name is required." };

  const supabase = createSupabase();
  const { error } = await supabase
    .from("clients")
    .update({
      name,
      email: stringOrNull(formData.get("email")),
      group_name: stringOrNull(formData.get("group_name")),
      notes: stringOrNull(formData.get("notes")),
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/clients");
  revalidatePath("/clients/" + id);
  redirect("/clients/" + id);
}

export async function deleteClientAction(id: string) {
  const supabase = createSupabase();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw new Error(error.message);
  setActiveClientCookie(null);
  revalidatePath("/clients");
  redirect("/clients");
}

export async function setActiveClient(id: string | null) {
  setActiveClientCookie(id);
  revalidatePath("/", "layout");
}

function stringOrNull(v: FormDataEntryValue | null): string | null {
  if (v == null) return null;
  const s = String(v).trim();
  return s ? s : null;
}
