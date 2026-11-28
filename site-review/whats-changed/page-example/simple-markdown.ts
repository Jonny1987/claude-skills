// EXAMPLE. Plain TypeScript with no dependencies; usable in any framework as it is.
// Reads the small part of Markdown that docs/ uses (headings, paragraphs, lists, tables, bold,
// italics, code, links, images and rules) into plain data, so pages can draw it as React elements without
// ever inserting HTML from a file.

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "strong"; children: Inline[] }
  | { kind: "em"; children: Inline[] }
  | { kind: "link"; href: string; children: Inline[] };

export type MarkdownImage = { alt: string; src: string };

export type Block =
  | { kind: "heading"; level: number; id: string; text: string; inline: Inline[] }
  | { kind: "paragraph"; inline: Inline[] }
  | { kind: "list"; ordered: boolean; items: Inline[][] }
  | { kind: "images"; images: MarkdownImage[] }
  | { kind: "table"; header: Inline[][]; rows: Inline[][][] }
  | { kind: "rule" };

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;
const BULLET = /^[-*+]\s+(.*)$/;
const NUMBERED = /^\d+[.)]\s+(.*)$/;
const RULE = /^(-{3,}|\*{3,}|_{3,})\s*$/;
const TABLE_ROW = /^\|(.*)\|$/;
const TABLE_RULE = /^:?-+:?$/;

/** The cells of one "| a | b |" line; "\|" is a bar inside a cell. */
function tableCells(line: string): string[] {
  return (line.match(TABLE_ROW)?.[1] ?? "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/\\\|/g, "|").trim());
}

/** The words of some inline Markdown, without its markers. */
export function plainText(inline: Inline[]): string {
  return inline.map((part) => ("text" in part ? part.text : plainText(part.children))).join("");
}

/** The anchor GitHub gives a heading: "What the site can't do yet" → what-the-site-cant-do-yet. */
export function headingId(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let text = "";
  const flush = () => {
    if (text) out.push({ kind: "text", text });
    text = "";
  };
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    let m: RegExpMatchArray | null;
    if ((m = rest.match(/^`([^`]+)`/))) {
      flush();
      out.push({ kind: "code", text: m[1] ?? "" });
    } else if ((m = rest.match(/^\*\*(.+?)\*\*/))) {
      flush();
      out.push({ kind: "strong", children: parseInline(m[1] ?? "") });
    } else if ((m = rest.match(/^\*([^*\s](?:[^*]*[^*\s])?)\*/))) {
      flush();
      out.push({ kind: "em", children: parseInline(m[1] ?? "") });
    } else if ((m = rest.match(/^\[([^\]]+)\]\(([^)\s]+)\)/))) {
      flush();
      out.push({ kind: "link", href: m[2] ?? "", children: parseInline(m[1] ?? "") });
    } else {
      text += source.charAt(i);
      i += 1;
      continue;
    }
    i += m[0].length;
  }
  flush();
  return out;
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const ids = new Map<string, number>();
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let images: MarkdownImage[] = [];
  let table: string[] = [];

  const endParagraph = () => {
    if (paragraph.length)
      blocks.push({ kind: "paragraph", inline: parseInline(paragraph.join(" ")) });
    paragraph = [];
  };
  const endList = () => {
    if (list)
      blocks.push({ kind: "list", ordered: list.ordered, items: list.items.map(parseInline) });
    list = null;
  };
  const endImages = () => {
    if (images.length) blocks.push({ kind: "images", images });
    images = [];
  };
  // Lines that start and end with "|" are a table when the second is the rule under the
  // headings (| --- | --- |); otherwise they are ordinary text.
  const endTable = () => {
    const [first, second, ...rest] = table;
    table = [];
    if (first === undefined) return;
    if (second !== undefined && tableCells(second).every((cell) => TABLE_RULE.test(cell))) {
      const header = tableCells(first).map(parseInline);
      const rows = rest.map((line) => {
        const cells = tableCells(line);
        return header.map((_, i) => parseInline(cells[i] ?? ""));
      });
      blocks.push({ kind: "table", header, rows });
    } else {
      const lines = second === undefined ? [first] : [first, second, ...rest];
      blocks.push({ kind: "paragraph", inline: parseInline(lines.join(" ")) });
    }
  };
  const endAll = () => {
    endParagraph();
    endList();
    endImages();
    endTable();
  };

  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (!trimmed) {
      endAll();
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = trimmed.match(IMAGE)) && line === trimmed) {
      endParagraph();
      endList();
      endTable();
      images.push({ alt: m[1] ?? "", src: m[2] ?? "" });
      continue;
    }
    endImages();
    if (line === trimmed && TABLE_ROW.test(trimmed)) {
      endParagraph();
      endList();
      table.push(trimmed);
      continue;
    }
    endTable();
    if (line === trimmed && RULE.test(trimmed)) {
      endAll();
      blocks.push({ kind: "rule" });
    } else if (line === trimmed && (m = trimmed.match(HEADING))) {
      endAll();
      const inline = parseInline(m[2] ?? "");
      const text = plainText(inline);
      const base = headingId(text);
      const seen = ids.get(base) ?? 0;
      ids.set(base, seen + 1);
      blocks.push({
        kind: "heading",
        level: (m[1] ?? "#").length,
        id: seen ? `${base}-${seen}` : base,
        text,
        inline,
      });
    } else if (line === trimmed && ((m = trimmed.match(BULLET)) || (m = trimmed.match(NUMBERED)))) {
      endParagraph();
      const ordered = !BULLET.test(trimmed);
      if (list && list.ordered !== ordered) endList();
      list ??= { ordered, items: [] };
      list.items.push(m[1] ?? "");
    } else if (list && line !== trimmed) {
      // An indented line carries on the list item above it.
      list.items[list.items.length - 1] += ` ${trimmed}`;
    } else {
      endList();
      paragraph.push(trimmed);
    }
  }
  endAll();
  return blocks;
}
