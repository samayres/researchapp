import Link from "next/link";
import { LoginForm } from "./form";

export const metadata = { title: "Sign in · Research Lab" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="text-3xl text-accent">◎</div>
          <h1 className="text-2xl font-semibold mt-2">Research Lab</h1>
          <p className="text-muted text-sm mt-1">Sign in to continue.</p>
        </div>

        <LoginForm next={searchParams.next || "/menu"} />

        <p className="text-center text-sm text-muted">
          New here?{" "}
          <Link href="/auth/signup" className="text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
