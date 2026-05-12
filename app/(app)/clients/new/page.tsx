import Link from "next/link";
import { ClientForm } from "@/components/client-form";

export const metadata = { title: "New client · Research Lab" };

export default function NewClientPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">New client</h1>
        <Link href="/clients" className="text-muted hover:text-text text-sm">
          ← Back
        </Link>
      </div>
      <ClientForm />
    </div>
  );
}
