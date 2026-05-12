import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Research Lab",
  description: "Modular UX research toolkit on Next.js + Supabase.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
