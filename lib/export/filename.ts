export function makeFilename(
  kind: string,
  name: string | null | undefined,
  suffix: string | null | undefined,
  ts: number | string | Date,
): string {
  const slug = (s: string | null | undefined) =>
    String(s || "untitled")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  const d = ts instanceof Date ? ts : new Date(ts);
  const dateStr =
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0");
  return [kind, slug(name), slug(suffix), dateStr].filter(Boolean).join("_");
}

export function fmtDate(ts: number | string | Date) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString();
}

export function fmtShortDate(ts: number | string | Date) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString();
}
