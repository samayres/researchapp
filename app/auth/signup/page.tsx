import Link from "next/link";
import { SignupForm } from "./form";

export const metadata = { title: "Create account · Research Lab" };

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="text-3xl text-accent">◎</div>
          <h1 className="text-2xl font-semibold mt-2">Create your account</h1>
          <p className="text-muted text-sm mt-1">Free with the Supabase free tier.</p>
        </div>

        <SignupForm />

        <p className="text-center text-sm text-muted">
          Already have one?{" "}
          <Link href="/auth/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
