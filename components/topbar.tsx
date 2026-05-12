"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  user: { email: string };
  activeClient: { id: string; name: string } | null;
};

const NAV: { href: string; label: string; match: (p: string) => boolean }[] = [
  { href: "/menu", label: "Menu", match: (p) => p.startsWith("/menu") || p.startsWith("/test") || p.startsWith("/session") },
  { href: "/clients", label: "Clients", match: (p) => p.startsWith("/clients") },
  { href: "/about", label: "About", match: (p) => p.startsWith("/about") },
];

export function Topbar({ activeClient }: Props) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 bg-surface border-b border-border px-5 py-3 flex items-center justify-between gap-3">
      <Link href="/menu" className="flex items-center gap-2 font-semibold">
        <span className="text-accent text-xl">◎</span>
        <span>Research Lab</span>
      </Link>

      <nav className="flex items-center gap-1">
        {NAV.map((n) => {
          const active = n.match(pathname);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={
                "px-3 py-1.5 rounded-md text-sm font-medium " +
                (active
                  ? "bg-accentSoft text-accent"
                  : "text-muted hover:bg-surface2 hover:text-text")
              }
            >
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        {activeClient ? (
          <span className="px-2.5 py-1 rounded-full bg-accentSoft text-accent text-xs font-medium">
            {activeClient.name}
          </span>
        ) : (
          <Link
            href="/clients"
            className="px-2.5 py-1 rounded-full border border-border text-muted text-xs hover:bg-surface2"
          >
            Pick a client
          </Link>
        )}
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="px-2.5 py-1 rounded-md text-xs text-muted hover:bg-surface2 hover:text-text"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
