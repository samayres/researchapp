import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Handles email-confirmation links and OAuth redirects.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/menu";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        new URL("/auth/login?error=" + encodeURIComponent(error.message), url),
      );
    }
  }
  return NextResponse.redirect(new URL(next, url));
}
