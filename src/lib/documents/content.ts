import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Nodes } from "mdast";
import { HttpError } from "../security";

export type Span = {
  text: string;
  bold?: boolean;
  italics?: boolean;
  code?: boolean;
};
export type Block =
  | { kind: "table"; rows: string[][] }
  | { kind: "text" | "code" | "title" | "heading" | "item"; spans: Span[] };

const parser = unified().use(remarkParse).use(remarkGfm);
function inline(node: Nodes, style: Omit<Span, "text"> = {}): Span[] {
  switch (node.type) {
    case "image":
    case "imageReference":
      return [{ ...style, text: node.alt || "" }];
    case "break":
      return [{ text: "\n" }];
    case "html":
    case "definition":
      return [];
    case "inlineCode":
      return [{ ...style, code: true, text: node.value }];
    case "strong":
      style = { ...style, bold: true };
      break;
    case "emphasis":
      style = { ...style, italics: true };
      break;
  }
  if ("children" in node)
    return node.children.flatMap((child) => inline(child, style));
  return "value" in node ? [{ ...style, text: node.value }] : [];
}

export function plain(block: Block) {
  return block.kind === "table"
    ? block.rows.map((row) => row.join("\t")).join("\n")
    : block.spans.map((run) => run.text).join("");
}

// Treat Markdown only as text and formatting. No HTML execution, network or local file access.
export function parseBlocks(text: string) {
  if (text.length > 200000 || text.split("\n").length > 5000)
    throw new HttpError(
      413,
      "Nội dung quá dài. Hãy chia thành các phần nhỏ hơn.",
    );
  const blocks: Block[] = [];
  let count = 0;
  function walk(node: Nodes) {
    switch (node.type) {
      case "table": {
        const width = Math.max(
          ...node.children.map((row) => row.children.length),
        );
        count += width * node.children.length;
        if (count > 12000 || width > 80)
          throw new HttpError(413, "Bảng quá lớn. Hãy chia nhỏ bảng.");
        const rows = node.children.map((row) =>
          Array.from({ length: width }, (_, i) => {
            const cell = row.children[i];
            return cell
              ? inline(cell)
                  .map((v) => v.text)
                  .join("")
                  .trim()
              : "";
          }),
        );
        blocks.push({ kind: "table", rows });
        break;
      }
      case "code":
        blocks.push({
          kind: "code",
          spans: [{ text: node.value, code: true }],
        });
        break;
      case "list":
        node.children.forEach((item, i) => {
          const prefix =
            item.checked != null
              ? item.checked
                ? "[x] "
                : "[ ] "
              : node.ordered
                ? String((node.start ?? 1) + i) + ". "
                : "• ";
          item.children.forEach((child, j) => {
            if (j === 0 && child.type === "paragraph")
              blocks.push({
                kind: "item",
                spans: [{ text: prefix }, ...inline(child)],
              });
            else walk(child);
          });
        });
        break;
      case "paragraph":
      case "heading": {
        const spans = inline(node);
        if (spans.length)
          blocks.push({
            kind:
              node.type === "paragraph"
                ? "text"
                : node.depth === 1
                  ? "title"
                  : "heading",
            spans,
          });
        break;
      }
      case "root":
      case "blockquote":
      case "footnoteDefinition":
        node.children.forEach(walk);
        break;
    }
  }
  walk(parser.parse(text));
  if (!blocks.length)
    throw new HttpError(400, "Chưa có nội dung văn bản để xuất.");
  return blocks;
}

export function grid(blocks: Block[]) {
  const rows: string[][] = [];
  const headers = new Set<number>();
  for (const block of blocks) {
    if (block.kind === "table") {
      headers.add(rows.length);
      rows.push(...block.rows);
    } else {
      if (block.kind === "title" || block.kind === "heading")
        headers.add(rows.length);
      for (const line of plain(block).split("\n")) rows.push(line.split("\t"));
    }
  }
  if (
    rows.length > 5000 ||
    rows.some((r) => r.length > 80 || r.some((v) => v.length > 32767))
  )
    throw new HttpError(413, "Dữ liệu vượt giới hạn ô. Hãy chia nhỏ bảng.");
  return { rows, headers };
}

export function csv(blocks: Block[]) {
  const { rows } = grid(blocks);
  function quote(value: string) {
    // Escape formula initiators even when hidden behind spaces or control characters.
    const protect =
      /^\s*[=+@\-＝＋＠－]/u.test(value) && !/^-\d+(?:[.,]\d+)?$/.test(value);
    return '"' + (protect ? "'" : "") + value.replaceAll('"', '""') + '"';
  }
  return "\uFEFF" + rows.map((row) => row.map(quote).join(",")).join("\r\n");
}

// Share space between short labels and long descriptions without collapsing a column.
export function columnShares(rows: string[][]) {
  const weights = rows[0].map((_, i) =>
    Math.sqrt(Math.min(80, Math.max(8, ...rows.map((row) => row[i].length)))),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => w / sum);
}
