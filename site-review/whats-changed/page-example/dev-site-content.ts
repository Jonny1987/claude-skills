// EXAMPLE (Vite). What only the development site shows: the change records in docs/changes/.
// Load this module only behind `if (__DEV_SITE__)` with a dynamic import, so any build that wasn't
// told to switch the team pages on (the live site's among them) leaves it, the records and every
// screenshot out entirely.
import { parseChangeRecord, sortChangeRecords, type ChangeRecord } from "./change-records";

const summaries = import.meta.glob<string>("/docs/changes/*/summary.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const screenshots = import.meta.glob<string>("/docs/changes/*/screenshots/*.{webp,png,jpg,jpeg}", {
  query: "?url",
  import: "default",
  eager: true,
});

export function changeRecords(): ChangeRecord[] {
  return sortChangeRecords(
    Object.entries(summaries).map(([path, source]) => {
      const folder = path.split("/").at(-2) ?? path;
      const images: Record<string, string> = {};
      for (const [shot, url] of Object.entries(screenshots)) {
        const [, , dir, ...rest] = shot.split("/").slice(1);
        if (dir === folder) images[rest.join("/")] = url;
      }
      return parseChangeRecord(folder, source, images);
    }),
  );
}
