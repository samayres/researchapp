import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/client-form";
import { getClient } from "@/lib/actions/clients";

export const metadata = { title: "Edit client · Research Lab" };

export default async function EditClientPage({
  params,
}: {
  params: { id: string };
}) {
  const client = await getClient(params.id);
  if (!client) notFound();

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Edit client</h1>
        <Link href={"/clients/" + params.id} className="text-muted hover:text-text text-sm">
          ← Back
        </Link>
      </div>
      <ClientForm client={client} />
    </div>
  );
}
