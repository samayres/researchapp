import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveClientId } from "@/lib/active-client";
import { Topbar } from "@/components/topbar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const activeId = getActiveClientId();
  let activeClient: { id: string; name: string } | null = null;
  if (activeId) {
    const { data } = await supabase
      .from("clients")
      .select("id, name")
      .eq("id", activeId)
      .maybeSingle();
    if (data) activeClient = { id: data.id, name: data.name };
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text">
      <Topbar user={{ email: user.email || "" }} activeClient={activeClient} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 py-7">{children}</main>
      <footer className="border-t border-border bg-surface text-muted text-xs px-5 py-3 flex justify-between">
        <span>Research Lab · Next.js + Supabase</span>
        <span>{user.email}</span>
      </footer>
    </div>
  );
}
