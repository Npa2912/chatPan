import PdfPrinter from "pdfmake";
import fonts from "pdfmake/build/vfs_fonts";
import type { Content } from "pdfmake/interfaces";
import { columnShares, plain, type Block } from "./content";

const font = (variant: string) =>
  Buffer.from(fonts["Roboto-" + variant + ".ttf"], "base64");
const printer = new PdfPrinter({
  Roboto: {
    normal: font("Regular"),
    bold: font("Medium"),
    italics: font("Italic"),
    bolditalics: font("MediumItalic"),
  },
});
export async function pdf(blocks: Block[], title: string) {
  const content = blocks.map((block): Content => {
    if (block.kind === "table") {
      const columns = block.rows[0].length;
      if (columns > 9)
        return { text: plain(block), fontSize: 9, margin: [0, 4, 0, 10] };
      return {
        table: {
          headerRows: 1,
          widths: columnShares(block.rows).map((f) =>
            Math.floor(f * (495 - 8 * columns)),
          ),
          body: block.rows.map((row, index) =>
            row.map((text) => ({
              text,
              bold: !index,
              color: index ? "#203142" : "#ffffff",
              fontSize: columns > 5 ? 9 : 10,
              fillColor: !index ? "#1C3650" : index % 2 ? "#EDF5F6" : "#FAFCFD",
              margin: [2, 4, 2, 4],
            })),
          ),
        },
        layout: "noBorders",
        margin: [0, 6, 0, 12],
      };
    }
    const big = block.kind === "title",
      heading = big || block.kind === "heading";
    return {
      text: block.spans.map((span) => ({
        text: span.text,
        bold: heading || span.bold,
        italics: span.italics,
      })),
      fontSize: big ? 21 : heading ? 15 : block.kind === "code" ? 9 : 11,
      color: heading && !big ? "#116963" : "#1C3650",
      margin: [
        block.kind === "item" ? 13 : 0,
        heading ? 9 : 0,
        0,
        heading ? 10 : 6,
      ],
    };
  });
  const doc = printer.createPdfKitDocument({
    info: { title, author: "chatPan" },
    pageSize: "A4",
    pageMargins: [50, 48, 50, 52],
    defaultStyle: { font: "Roboto", lineHeight: 1.3 },
    footer: (page, total) => ({
      text: page + " / " + total,
      alignment: "right",
      fontSize: 9,
      color: "#526D83",
      margin: [0, 13, 50, 0],
    }),
    content,
  });
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}
