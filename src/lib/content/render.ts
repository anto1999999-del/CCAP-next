import { cleanPostHtml } from "../blog/html";
import type { BodyFormat } from "./schema";

/**
 * Turning a stored body into HTML for the page.
 *
 * Two formats, one function, because the editor's preview and the public page
 * must agree. A preview that renders differently from the page is worse than no
 * preview: it tells the writer their article is fine when it is not.
 *
 * Both paths end at the same sanitiser. Markdown can contain raw HTML, so
 * "it came from markdown" is not a reason to trust it, and the imported
 * WordPress articles are HTML by definition.
 */

/**
 * A small markdown renderer.
 *
 * Deliberately small: headings, bold, italic, links, images, bulleted and
 * numbered lists, pipe tables, quotes, code and paragraphs. That is what the
 * toolbar and the weekly blog drafts produce, and what a yard
 * writing about used parts needs. A full markdown library is a large dependency
 * and a wider attack surface for a feature nobody asked for.
 *
 * Anything it does not understand falls through as text and is escaped, so an
 * unsupported construct shows as what was typed rather than disappearing.
 */
function markdownToHtml(markdown: string): string {
  const escaped = markdown
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = escaped.split(/\r?\n/);
  const html: string[] = [];

  // Which list is open, if any. A tag rather than a flag, because a bulleted
  // list followed straight by a numbered one must close as </ul> and open as
  // <ol>, not carry on as one list.
  let list: "ul" | "ol" | null = null;
  let inQuote = false;
  let inCode = false;
  let paragraph: string[] = [];

  const closeParagraph = () => {
    if (paragraph.length > 0) {
      html.push(`<p>${inline(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };

  const closeList = () => {
    if (list) {
      html.push(`</${list}>`);
      list = null;
    }
  };

  const closeQuote = () => {
    if (inQuote) {
      html.push("</blockquote>");
      inQuote = false;
    }
  };

  const closeBlocks = () => {
    closeParagraph();
    closeList();
    closeQuote();
  };

  const openList = (tag: "ul" | "ol") => {
    closeParagraph();
    closeQuote();
    if (list !== tag) {
      closeList();
      html.push(`<${tag}>`);
      list = tag;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      closeBlocks();
      html.push(inCode ? "</code></pre>" : "<pre><code>");
      inCode = !inCode;
      continue;
    }

    if (inCode) {
      html.push(line);
      continue;
    }

    if (trimmed === "") {
      closeBlocks();
      continue;
    }

    // A pipe table: a header row, then a |---| row. Without the separator it is
    // only a line with pipes in it and stays text, as in markdown itself.
    if (isTableRow(trimmed) && isTableSeparator(lines[i + 1]?.trim() ?? "")) {
      closeBlocks();
      const rows: string[] = [];
      let next = i + 2;
      while (next < lines.length && isTableRow(lines[next].trim())) {
        rows.push(lines[next].trim());
        next++;
      }
      html.push(renderTable(trimmed, rows));
      i = next - 1;
      continue;
    }

    const heading = trimmed.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      closeBlocks();
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      openList("ul");
      html.push(`<li>${inline(trimmed.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }

    // Numbered steps. The typed numbers are dropped because <ol> counts, so a
    // list typed 1, 1, 1 (which markdown allows) still reads 1, 2, 3.
    if (/^\d+\.\s+/.test(trimmed)) {
      openList("ol");
      html.push(`<li>${inline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }

    if (trimmed.startsWith("&gt; ")) {
      closeParagraph();
      closeList();
      if (!inQuote) {
        html.push("<blockquote>");
        inQuote = true;
      }
      html.push(`<p>${inline(trimmed.slice(5))}</p>`);
      continue;
    }

    if (list || inQuote) closeBlocks();
    paragraph.push(trimmed);
  }

  closeBlocks();
  if (inCode) html.push("</code></pre>");

  return html.join("\n");
}

function isTableRow(line: string): boolean {
  return line.length > 1 && line.startsWith("|") && line.endsWith("|");
}

/** |---|:---:|---:| and the like: only pipes, dashes, colons and spaces. */
function isTableSeparator(line: string): boolean {
  return isTableRow(line) && line.includes("-") && /^\|[\s:|-]+\|$/.test(line);
}

function tableCells(row: string): string[] {
  return row
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());
}

function renderTable(header: string, rows: string[]): string {
  const head = tableCells(header)
    .map((cell) => `<th scope="col">${inline(cell)}</th>`)
    .join("");
  const body = rows.map(
    (row) => `<tr>${tableCells(row).map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`,
  );
  return ["<table>", `<thead><tr>${head}</tr></thead>`, "<tbody>", ...body, "</tbody>", "</table>"].join("\n");
}

/** Bold, italic, code, images and links, inside a line. */
function inline(text: string): string {
  return (
    text
      // No loading attribute here: the sanitiser gives every image loading and
      // decoding, and setting it here too put a duplicate attribute in the page.
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" />')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])_([^_]+)_/g, "$1<em>$2</em>")
      // *italic*, after bold so every ** is already gone. It must start and end
      // on a non-space, so "2 * 3 * 4" stays arithmetic rather than italic.
      .replace(/(^|[^*\w])\*(?![\s*])([^*]*?[^\s*])\*(?![*\w])/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
  );
}

export function renderBody(body: string, format: BodyFormat): string {
  const html = format === "markdown" ? markdownToHtml(body) : body;

  // Sanitised either way. Markdown can carry raw HTML, so where it came from is
  // not a reason to trust it.
  return cleanPostHtml(html);
}

/**
 * The first plain words of a body, for an excerpt nobody has written.
 *
 * An article with no excerpt should still say something on the index and in
 * search results, rather than showing its title twice.
 */
export function excerptFrom(body: string, format: BodyFormat, limit = 200): string {
  const text = renderBody(body, format)
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= limit) return text;

  // Cut at a word, not mid-word, so the tail is not a fragment.
  const cut = text.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}
