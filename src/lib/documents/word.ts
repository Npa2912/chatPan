import {
  Document,
  Footer,
  Paragraph,
  HeadingLevel,
  AlignmentType,
  PageNumber,
  Packer,
  Table,
  TableCell,
  TableRow,
  TableLayoutType,
  TextRun,
  WidthType,
  BorderStyle,
} from "docx";
import { columnShares, type Block } from "./content";

const ink = "1C3650",
  teal = "116963",
  border = { style: BorderStyle.SINGLE, size: 4, color: "CDDDE3" };
export async function word(blocks: Block[], title: string) {
  const children = blocks.map((block) => {
    if (block.kind === "table") {
      const widths = columnShares(block.rows).map((f) => Math.round(9299 * f));
      return new Table({
        columnWidths: widths,
        layout: TableLayoutType.FIXED,
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: border,
          bottom: border,
          left: border,
          right: border,
          insideHorizontal: border,
          insideVertical: border,
        },
        margins: { left: 105, right: 105, top: 80, bottom: 80 },
        rows: block.rows.map(
          (row, y) =>
            new TableRow({
              tableHeader: y === 0 ? true : undefined,
              children: row.map(
                (text, col) =>
                  new TableCell({
                    width: { size: widths[col], type: WidthType.DXA },
                    shading: {
                      fill: y === 0 ? ink : y % 2 ? "F2F7FA" : "FFFFFF",
                    },
                    children: [
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text,
                            font: "Arial",
                            bold: y === 0,
                            color: y === 0 ? "FFFFFF" : ink,
                            size: 21,
                          }),
                        ],
                      }),
                    ],
                  }),
              ),
            }),
        ),
      });
    }
    const big = block.kind === "title",
      heading = big || block.kind === "heading";
    return new Paragraph({
      heading: big
        ? HeadingLevel.HEADING_1
        : heading
          ? HeadingLevel.HEADING_2
          : undefined,
      keepNext: heading,
      widowControl: true,
      spacing: {
        before: heading ? 225 : 60,
        after: heading ? 175 : 105,
        line: 325,
      },
      indent: block.kind === "item" ? { left: 375, hanging: 300 } : undefined,
      shading: block.kind === "code" ? { fill: "F1F5F8" } : undefined,
      children: block.spans.flatMap((span) =>
        span.text.split("\n").map(
          (text, i) =>
            new TextRun({
              text,
              break: i ? 1 : undefined,
              bold: heading || span.bold,
              italics: span.italics,
              font: span.code ? "Consolas" : "Arial",
              size: big ? 35 : heading ? 27 : span.code ? 20 : 23,
              color: big ? ink : heading ? teal : "203142",
            }),
        ),
      ),
    });
  });
  const file = new Document({
    creator: "chatPan",
    title,
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1247, bottom: 1247, left: 1360, right: 1247 },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 18,
                    color: "627989",
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
  return Packer.toBuffer(file);
}
