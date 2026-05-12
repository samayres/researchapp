import { cookies } from "next/headers";

const COOKIE = "rl_active_client";

export function getActiveClientId(): string | null {
  return cookies().get(COOKIE)?.value || null;
}

export function setActiveClientCookie(clientId: string | null) {
  const store = cookies();
  if (clientId) {
    store.set(COOKIE, clientId, {
      httpOnly: false, // useful client-side for chip refresh
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  } else {
    store.delete(COOKIE);
  }
}
