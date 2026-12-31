import ExcelJS from "exceljs";
import { grid, type Block } from "./content";
export async function spreadsheet(blocks: Block[], title: string) {
  const book = new ExcelJS.Workbook();
  book.creator = "chatPan";
  book.title = title;
  const sheet = book.addWorksheet("Nội dung", {
    pageSetup: {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });
  const { headers, rows } = grid(blocks);
  const widths: number[] = [];
  const columns = Math.max(...rows.map((row) => row.length));
  rows.forEach((values, n) => {
    const header = headers.has(n);
    const row = sheet.addRow(
      values.map((value) => {
        // Never interpret a model-supplied value as a formula, URL or macro.
        if (
          !header &&
          /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) &&
          value.length <= 15
        )
          return Number(value);
        return value;
      }),
    );
    row.eachCell((cell, col) => {
      widths[col] = Math.min(
        54,
        Math.max(
          widths[col] || 16,
          values.length === 1 && columns > 1 ? 16 : values[col - 1].length + 4,
        ),
      );
      cell.alignment = { vertical: "middle", wrapText: true };
      cell.font = {
        name: "Calibri",
        size: 12,
        bold: header,
        color: { argb: header ? "FFFFFFFF" : "FF193952" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: header ? "FF1C3650" : n % 2 ? "FFEAF4F6" : "FFFFFFFF",
        },
      };
    });
  });
  widths.forEach((width, col) => {
    sheet.getColumn(col).width = width;
  });
  rows.forEach((values, n) => {
    const row = sheet.getRow(n + 1);
    const merged = values.length === 1 && sheet.columnCount > 1;
    if (merged) sheet.mergeCells(n + 1, 1, n + 1, sheet.columnCount);
    row.height = Math.min(
      409,
      Math.max(
        1,
        ...values.map((v, i) =>
          Math.ceil(
            v.length /
              ((merged ? widths.reduce((a, b) => a + b, 0) : widths[i + 1]) -
                3),
          ),
        ),
      ) *
        19 +
        9,
    );
  });
  if (blocks.length === 1 && blocks[0].kind === "table") {
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: rows.length, column: sheet.columnCount },
    };
  }
  return Buffer.from(await book.xlsx.writeBuffer());
}
