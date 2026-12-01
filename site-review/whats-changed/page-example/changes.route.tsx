import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { DocMarkdown } from "@/components/doc-markdown";
import { formatRecordDate } from "@/lib/change-records";
import { parseMarkdown } from "@/lib/simple-markdown";

// EXAMPLE (TanStack Start + Tailwind). What's changed: the change records in docs/changes/, one
// at a time, only in a build told to switch the team pages on (the development site's). Any other
// build, the live site's included, drops the records and their screenshots and answers "not
// found". Replace "this site" with the site's name, and add the site's own header where marked.
export const Route = createFileRoute("/changes")({
  validateSearch: (s: Record<string, unknown>): { record?: string | undefined } => ({
    record: typeof s["record"] === "string" ? s["record"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "What's changed" },
      {
        name: "description",
        content: "Each set of changes made to this site, with before-and-after screenshots.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async () => {
    if (!__DEV_SITE__) throw notFound();
    const { changeRecords } = await import("@/lib/dev-site-content");
    return { records: changeRecords() };
  },
  component: ChangesPage,
});

function ChangesPage() {
  const { records } = Route.useLoaderData();
  const { record } = Route.useSearch();
  const navigate = useNavigate({ from: "/changes" });
  const current = records.find((r) => r.slug === record) ?? records[0];
  const sections = current
    ? parseMarkdown(current.body).filter((b) => b.kind === "heading" && b.level === 2)
    : [];

  // Choosing another set of changes moves focus to its title, as other in-page screens do.
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(current?.slug);
  useEffect(() => {
    if (current && shown.current !== current.slug) {
      shown.current = current.slug;
      title.current?.focus();
    }
  }, [current]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6 md:px-8">
      {/* the site's own header goes here */}
      <header className="border-b pb-6">
        <p className="mb-2 text-sm font-semibold text-primary">Development site only</p>
        <h1 className="text-4xl font-extrabold">What's changed</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Each set of changes made to this site: what changed for people using the site, why, and
          what it looked like before and after. Newest first.
        </p>
        {records.length > 1 && (
          <div className="mt-5 max-w-2xl">
            <label htmlFor="record" className="text-sm font-semibold">
              Set of changes
            </label>
            <select
              id="record"
              value={current?.slug}
              onChange={(e) => navigate({ search: { record: e.target.value }, resetScroll: false })}
              className="mt-1.5 block h-11 w-full rounded-md border border-input bg-background px-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {records.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {formatRecordDate(r.date)} — {r.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>

      {!current ? (
        <p className="mt-8 text-muted-foreground">
          There are no change records yet. They are added to docs/changes/ with each set of changes.
        </p>
      ) : (
        <article className="mt-8">
          <p className="text-sm font-semibold text-muted-foreground">
            {formatRecordDate(current.date)}
            {current.branch && <> · made on the branch {current.branch}</>}
          </p>
          <h2
            ref={title}
            tabIndex={-1}
            className="mt-1 text-balance text-3xl font-extrabold focus:outline-none"
          >
            {current.title}
          </h2>
          {current.summary && (
            <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{current.summary}</p>
          )}
          {sections.length > 1 && (
            <nav aria-label="In this set of changes" className="mt-6 rounded-xl border bg-card p-4">
              <p className="text-sm font-semibold">In this set of changes</p>
              <ol className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {sections.map(
                  (s) =>
                    s.kind === "heading" && (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          className="text-primary underline-offset-2 hover:underline"
                        >
                          {s.text}
                        </a>
                      </li>
                    ),
                )}
              </ol>
            </nav>
          )}
          <DocMarkdown
            key={current.slug}
            source={current.body}
            images={current.images}
            headingShift={1}
            panelLevel={3}
            className="max-w-none"
          />
        </article>
      )}
    </main>
  );
}
