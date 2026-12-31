import PptxGenJS from "pptxgenjs";
import type { Block } from "./content";
import { plain, columnShares } from "./content";
import { HttpError } from "../security";

type Section = {
  title: string;
  lines: string[];
  table?: string[][];
  shares?: number[];
  cover?: boolean;
};
export async function slides(blocks: Block[], title: string) {
  const pages: Section[] = [];
  let page: Section | undefined;
  let height = 0;
  function start(heading: string, cover = false) {
    if (pages.length >= 100)
      throw new HttpError(
        413,
        "Nội dung quá dài cho 100 slide. Hãy chia nhỏ bài trình chiếu.",
      );
    page = { title: heading, lines: [], cover };
    pages.push(page);
    height = 0;
  }
  for (const block of blocks) {
    const value = plain(block).trim();
    if (!value) continue;
    if (block.kind === "title" || block.kind === "heading") {
      start(value, block.kind === "title" && !pages.length);
      continue;
    }
    if (!page) start(title);
    if (page?.table) start(page.title);
    if (
      block.kind === "table" &&
      block.rows[0].length <= 7 &&
      block.rows.every((row) => row.every((cell) => cell.length <= 100))
    ) {
      const shares = columnShares(block.rows);
      const [header, ...body] = block.rows;
      if (page?.cover || page?.lines.length) start(page.title);
      if (!page) throw new Error("Missing table slide");
      page.table = [header];
      page.shares = shares;
      let remaining = 11;
      for (const row of body) {
        const used =
          Math.max(
            ...row.map((v, i) => Math.ceil(v.length / (shares[i] * 90))),
          ) + 0.7;
        if (remaining < used && page.table.length > 1) {
          start(page.title);
          page.table = [header];
          page.shares = shares;
          remaining = 11;
        }
        page.table.push(row);
        remaining -= used;
      }
      continue;
    }
    const lines =
      block.kind === "table"
        ? block.rows.map((row) => row.join("   /   "))
        : value.split("\n");
    for (const line of lines) {
      let rest = line.trim();
      while (rest) {
        let end = Math.min(225, rest.length);
        if (end < rest.length && rest.lastIndexOf(" ", end) > 150)
          end = rest.lastIndexOf(" ", end);
        const part = rest.slice(0, end);
        if (!page) throw new Error("Missing slide");
        const extent = Math.ceil(part.length / 65) + 0.6;
        if (height + extent > (page.cover ? 4 : 10)) start(page.title, false);
        page.lines.push(part);
        height += extent;
        rest = rest.slice(end).trim();
      }
    }
  }
  const deck = new PptxGenJS();
  deck.layout = "LAYOUT_WIDE";
  deck.title = title;
  deck.author = "chatPan";
  deck.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
  const dark = "142B40",
    teal = "08726C";
  pages.forEach(({ title: heading, lines, cover, table, shares }, index) => {
    const slide = deck.addSlide();
    slide.background = { color: cover ? dark : "F5F9FB" };
    slide.addShape(deck.ShapeType.rect, {
      x: 0.87,
      y: 0.66,
      w: 1.02,
      h: 0.08,
      fill: { color: cover ? "F5C46B" : teal },
      line: { transparency: 100 },
    });
    slide.addText(heading, {
      x: 0.87,
      y: cover ? 1.2 : 0.86,
      w: 11.6,
      h: cover ? 2.45 : 1.25,
      color: cover ? "FFFFFF" : dark,
      fontSize: cover ? 40 : 28,
      bold: true,
      margin: 0,
      fit: "shrink",
      valign: "middle",
    });
    if (table && shares) {
      slide.addTable(
        table.map((row, y) =>
          row.map((text) => ({
            text,
            options: {
              bold: !y,
              color: y ? dark : "FFFFFF",
              fill: { color: !y ? dark : y % 2 ? "E0EEF0" : "FFFFFF" },
            },
          })),
        ),
        {
          x: 0.87,
          y: 2.25,
          w: 11.58,
          colW: shares.map((f) => 11.58 * f),
          fontFace: "Arial",
          autoPage: false,
          margin: 0.1,
          fontSize: 14,
          valign: "middle",
          border: { type: "solid", pt: 1, color: "FFFFFF" },
        },
      );
    }
    if (lines.length)
      slide.addText(lines.join("\n"), {
        x: 0.9,
        y: cover ? 3.94 : 2.3,
        w: 11.44,
        h: cover ? 2.35 : 4.18,
        margin: 0,
        valign: "top",
        color: cover ? "CEE2EB" : "26445C",
        fontSize: 19,
        paraSpaceAfter: 12,
        fit: "shrink",
        breakLine: false,
      });
    slide.addText(
      String(index + 1).padStart(2, "0") +
        "   /   " +
        String(pages.length).padStart(2, "0"),
      {
        x: 10.1,
        y: 6.85,
        w: 2.3,
        h: 0.25,
        align: "right",
        fontSize: 11,
        bold: true,
        color: cover ? "F5C46B" : teal,
        margin: 0,
      },
    );
  });
  return Buffer.from(
    (await deck.write({
      outputType: "nodebuffer",
      compression: true,
    })) as ArrayBuffer,
  );
}
