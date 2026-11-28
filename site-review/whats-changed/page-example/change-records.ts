// EXAMPLE. Reads a change record (docs/changes/<folder>/summary.md) into what the page shows.
// Plain TypeScript with no dependencies; usable in any framework as it is.
// Change records are folders in docs/changes/ (see docs/changes/README.md): a summary.md that
// starts with a short header, and its screenshots. This reads one into what the page shows.

export type ChangeRecord = {
  /** The folder name, e.g. 2026-11-22-claude-changes-3; also the record's address on the page. */
  slug: string;
  title: string;
  date: string;
  branch: string;
  commits: string;
  summary: string;
  /** The summary's Markdown after its header and its own title. */
  body: string;
  /** Each screenshot's path as summary.md names it (screenshots/…) → where the site serves it. */
  images: Record<string, string>;
};

export function parseChangeRecord(
  slug: string,
  source: string,
  images: Record<string, string> = {},
): ChangeRecord {
  const meta: Record<string, string> = {};
  let body = source.replace(/\r\n?/g, "\n");
  const header = body.match(/^---\n([\s\S]*?)\n---\n?/);
  if (header) {
    for (const line of (header[1] ?? "").split("\n")) {
      const m = line.match(/^([A-Za-z_]+):\s*(.*)$/);
      if (m?.[1])
        meta[m[1]] = (m[2] ?? "")
          .replace(/\s+#\s.*$/, "")
          .replace(/^(["'])(.*)\1$/, "$2")
          .trim();
    }
    body = body.slice(header[0].length);
  }
  // The page shows the title itself, so the summary's own "# Title" line is dropped.
  body = body.replace(/^\s*# [^\n]*\n/, "");
  return {
    slug,
    title: meta["title"] || slug,
    date: meta["date"] || slug.slice(0, 10),
    branch: meta["branch"] || "",
    commits: meta["commits"] || "",
    summary: meta["summary"] || "",
    body: body.trim(),
    images,
  };
}

/** Newest first; records from the same day keep the later folder name first. */
export function sortChangeRecords(records: ChangeRecord[]): ChangeRecord[] {
  return [...records].sort((a, b) =>
    a.date === b.date
      ? b.slug.localeCompare(a.slug, "en", { numeric: true })
      : b.date.localeCompare(a.date),
  );
}

/** "2026-11-22" → "22 Nov 2026" (left as written if it isn't a date). */
export function formatRecordDate(date: string): string {
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return date;
  const month = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ][Number(m[2]) - 1];
  return month ? `${Number(m[3])} ${month} ${m[1]}` : date;
}
