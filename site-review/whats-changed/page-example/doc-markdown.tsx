// EXAMPLE (React + Tailwind + shadcn/ui Dialog + lucide icons). Draws a record: each "###" fix as
// its own panel, its before-and-after pair side by side, each picture opening full size.
import { Fragment, type ReactNode } from "react";
import { ExternalLink, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  parseMarkdown,
  plainText,
  type Block,
  type Inline,
  type MarkdownImage,
} from "@/lib/simple-markdown";
import { cn } from "@/lib/utils";

type Props = {
  source: string;
  /** Where each image the Markdown names is served; images it can't find are left out. */
  images?: Record<string, string>;
  /** Added to each heading's level, so a document's ## sits under the page's own heading. */
  headingShift?: number;
  /** Headings at this level in the file (### is 3) each start a panel holding everything up to
   *  the next heading, so a fix's description and its screenshots read as one. */
  panelLevel?: number;
  className?: string;
};

type Item = { block: Block } | { panel: Extract<Block, { kind: "heading" }>; blocks: Block[] };

/** Gathers each heading at `level`, and what follows it up to the next heading, into a panel. */
function intoPanels(blocks: Block[], level?: number): Item[] {
  const items: Item[] = [];
  let open: Extract<Item, { panel: unknown }> | null = null;
  for (const block of blocks) {
    if (block.kind === "heading") {
      open = null;
      if (level && block.level === level) {
        open = { panel: block, blocks: [] };
        items.push(open);
        continue;
      }
    }
    if (open && block.kind !== "rule") open.blocks.push(block);
    else items.push({ block });
  }
  return items;
}

const headingStyle: Record<number, string> = {
  1: "mt-2 text-4xl font-extrabold",
  2: "mt-12 border-t pt-8 text-2xl font-extrabold",
  3: "mt-8 text-xl font-bold",
  4: "mt-6 text-lg font-bold",
  5: "mt-4 font-bold",
  6: "mt-4 font-semibold",
};

/** Draws a document from docs/ as React elements; nothing from the file is inserted as HTML. */
export function DocMarkdown({
  source,
  images = {},
  headingShift = 0,
  panelLevel,
  className,
}: Props) {
  const items = intoPanels(parseMarkdown(source), panelLevel);
  return (
    <div className={cn("max-w-3xl text-base leading-relaxed", className)}>
      {items.map((item, i) =>
        "panel" in item ? (
          <section
            key={i}
            aria-labelledby={item.panel.id}
            className="mt-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-6 [&>:first-child]:mt-0"
          >
            <BlockView block={item.panel} images={images} headingShift={headingShift} />
            {item.blocks.map((block, j) => (
              <BlockView
                key={j}
                block={block}
                images={images}
                headingShift={headingShift}
                inPanel
              />
            ))}
          </section>
        ) : (
          <BlockView key={i} block={item.block} images={images} headingShift={headingShift} />
        ),
      )}
    </div>
  );
}

function BlockView({
  block,
  images,
  headingShift,
  inPanel = false,
}: {
  block: Block;
  images: Record<string, string>;
  headingShift: number;
  inPanel?: boolean;
}) {
  switch (block.kind) {
    case "heading": {
      const level = Math.min(6, block.level + headingShift);
      const Tag = `h${level}` as "h2";
      return (
        <Tag id={block.id} className={cn("scroll-mt-6 text-balance", headingStyle[level])}>
          <InlineView parts={block.inline} />
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p className="mt-4 max-w-[72ch]">
          <InlineView parts={block.inline} />
        </p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          className={cn(
            "mt-4 max-w-[72ch] space-y-1.5 pl-6",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineView parts={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "images":
      return <Gallery images={block.images} served={images} inPanel={inPanel} />;
    case "table":
      return <TableView header={block.header} rows={block.rows} inPanel={inPanel} />;
    case "rule":
      return <hr className="my-8" />;
  }
}

const sideBadge =
  "inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide";

/** A table. One with "Before" and "After" columns is a fix's measurements: those columns get the
 *  same labels the screenshots have, and the "After" figures stand out. A wide table scrolls
 *  sideways inside its frame instead of stretching the page. */
function TableView({
  header,
  rows,
  inPanel,
}: {
  header: Inline[][];
  rows: Inline[][][];
  inPanel: boolean;
}) {
  const sides = header.map((cell) => {
    const word = plainText(cell).trim().toLowerCase();
    return word === "before" || word === "after" ? word : null;
  });
  return (
    <div
      className={cn(
        "mt-5 overflow-x-auto rounded-xl border",
        inPanel ? "bg-background" : "bg-card",
      )}
    >
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            {header.map((cell, i) => (
              <th key={i} scope="col" className="px-3 py-2.5 align-bottom font-semibold">
                {sides[i] ? (
                  <span
                    className={cn(
                      sideBadge,
                      sides[i] === "after"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    <InlineView parts={cell} />
                  </span>
                ) : (
                  <InlineView parts={cell} />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b last:border-b-0">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-3 py-2.5 align-top font-normal">
                    <InlineView parts={cell} />
                  </th>
                ) : (
                  <td
                    key={i}
                    className={cn(
                      "px-3 py-2.5 align-top tabular-nums",
                      sides[i] === "after" && "font-semibold",
                      sides[i] === "before" && "text-muted-foreground",
                    )}
                  >
                    <InlineView parts={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Before-and-after screenshots side by side on a computer, one under another on a phone. */
function Gallery({
  images,
  served,
  inPanel,
}: {
  images: MarkdownImage[];
  served: Record<string, string>;
  inPanel: boolean;
}) {
  const shown = images.filter((image) => served[image.src]);
  if (!shown.length) return null;
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {shown.map((image) => {
        const m = image.alt.match(/^(Before|After)\s*:\s*(.*)$/i);
        const word = m?.[1]?.toLowerCase();
        const label = word ? word.charAt(0).toUpperCase() + word.slice(1) : null;
        const text = m ? (m[2] ?? "") : image.alt;
        const caption = text.charAt(0).toUpperCase() + text.slice(1);
        return (
          <figure
            key={image.src}
            className={cn("min-w-0 rounded-xl border p-3", inPanel ? "bg-background" : "bg-card")}
          >
            {label && (
              <span
                className={cn(
                  "mb-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide",
                  label === "After"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground",
                )}
              >
                {label}
              </span>
            )}
            <Screenshot
              src={served[image.src] ?? ""}
              alt={image.alt}
              label={label}
              caption={caption}
            />
            {caption && (
              <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

function InlineView({ parts }: { parts: Inline[] }): ReactNode {
  return parts.map((part, i) => {
    switch (part.kind) {
      case "text":
        return <Fragment key={i}>{part.text}</Fragment>;
      case "code":
        return (
          <code key={i} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">
            {part.text}
          </code>
        );
      case "strong":
        return (
          <strong key={i} className="font-semibold">
            <InlineView parts={part.children} />
          </strong>
        );
      case "em":
        return (
          <em key={i}>
            <InlineView parts={part.children} />
          </em>
        );
      case "link":
        return <LinkView key={i} href={part.href} parts={part.children} />;
    }
  });
}

const linkStyle = "font-semibold text-primary underline underline-offset-2 hover:no-underline";

/** Links within the page and to other websites work; anything else stays plain text. */
function LinkView({ href, parts }: { href: string; parts: Inline[] }) {
  if (/^#[\w-]+$/u.test(href)) {
    return (
      <a href={href} className={linkStyle}>
        <InlineView parts={parts} />
      </a>
    );
  }
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkStyle}>
        <InlineView parts={parts} />
      </a>
    );
  }
  return <InlineView parts={parts} />;
}

/** A screenshot that opens full size in a window when clicked; tall ones scroll inside it. On a
 *  phone it fits the screen width instead (pinch to zoom, or open it on its own). */
function Screenshot({
  src,
  alt,
  label,
  caption,
}: {
  src: string;
  alt: string;
  label: string | null;
  caption: string;
}) {
  return (
    // The dialog's own trigger, so closing it returns focus to the screenshot that opened it.
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Show full size: ${alt}`}
          className="group relative mx-auto block max-w-full cursor-zoom-in rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-auto max-h-[680px] w-auto max-w-full rounded-md border transition group-hover:brightness-95"
          />
          <span
            aria-hidden
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-foreground/80 px-2 py-1 text-xs font-semibold text-background shadow-sm"
          >
            <Maximize2 className="size-3" />
            Full size
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[94dvh] w-[calc(100vw-1rem)] max-w-[1420px] grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden p-3 sm:p-4">
        <div className="pr-12">
          <DialogTitle className="text-base font-bold">{label ?? "Screenshot"}</DialogTitle>
          <DialogDescription className="mt-0.5 text-sm">
            {caption || alt}{" "}
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-2 hover:no-underline"
            >
              Open on its own
              <ExternalLink aria-hidden className="size-3.5" />
            </a>
          </DialogDescription>
        </div>
        <div className="min-h-0 overflow-auto rounded-md border bg-muted/40">
          <img src={src} alt={alt} className="mx-auto block h-auto max-w-full sm:max-w-none" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
