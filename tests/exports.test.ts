import "dotenv/config";
import { describe, it, expect } from "vitest";
import mammoth from "mammoth";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import {
  requestedFormats,
  simpleExport,
  fileStem,
} from "../src/lib/documents/formats";
import { documentPlan } from "../src/lib/documents/plan";
import { renderDocuments } from "../src/lib/documents/render";

const sample = [
  "# Kế hoạch học tập",
  "## Mục tiêu",
  "Ôn tập **tiếng Việt** mỗi ngày.",
  "- Đọc sách\n- Viết bài",
  "## Thời gian",
  "| Tên | Số giờ |\n| --- | --- |\n| Toán | 3 |\n| Văn | 2 |",
].join("\n\n");

describe("document requests", () => {
  it.each([
    ["gửi file word cho t", ["docx"]],
    ["gửi file Word cho tôi được không?", ["docx"]],
    ["tao cho t 1 file .docx ve An", ["docx"]],
    ["xuất bản trên ra PDF và Word", ["pdf", "docx"]],
    ["làm slide thuyết trình", ["pptx"]],
    ["Chuyển file Word sang PDF", ["pdf"]],
    ["lập kế hoạch rồi xuất file Excel", ["xlsx"]],
    ["Tạo tệp csv", ["csv"]],
    ["Create an Excel spreadsheet", ["xlsx"]],
    ["send this as a PDF", ["pdf"]],
    ["PDF là gì?", []],
    ["Tôi đang học Word", []],
    ["Đừng tạo file word", []],
    ["Chỉ tôi cách tạo file PDF", []],
    ["Hướng dẫn sử dụng Excel", []],
    ["Làm thế nào để tạo file Word?", []],
    [
      "Yêu cầu sau bài viết" + " nội dung ".repeat(300) + ". Xuất file Word",
      ["docx"],
    ],
    ["Word có tính năng gì?", []],
    ["có thể nói về file Word không", []],
    ["Tạo ảnh phi hành gia", []],
  ])("routes %s", (prompt, expected) =>
    expect(requestedFormats(prompt as string)).toEqual(expected),
  );
  it("uses the latest answer only for direct conversion and asks when no source exists", () => {
    const ask = { role: "user", content: "gửi file word cho t" };
    expect(simpleExport(ask.content)).toBe(true);
    expect(documentPlan([ask]).formats).toEqual([]);
    expect(
      documentPlan([{ role: "assistant", content: sample }, ask]).localReply,
    ).toEqual(sample);
    expect(
      documentPlan([
        { role: "assistant", content: sample },
        { ...ask, attachmentIds: ["a"] },
      ]).localReply,
    ).toBeUndefined();
    expect(
      documentPlan([
        { role: "assistant", content: "Píp không thể gửi file Word." },
        ask,
      ]).localReply,
    ).toBeUndefined();
    expect(
      documentPlan([
        { role: "assistant", content: sample },
        { ...ask, content: "làm file word về mặt trời" },
      ]).instructions,
    ).toContain("Markdown");
    const clarification = {
      role: "assistant",
      content: documentPlan([ask]).localReply!,
    };
    expect(
      documentPlan([
        ask,
        clarification,
        { role: "user", content: "Kế hoạch ôn thi" },
      ]).formats,
    ).toEqual(["docx"]);
    expect(
      documentPlan([ask, clarification, { role: "user", content: "Thôi" }])
        .formats,
    ).toEqual([]);
    const oldAnswer = "> *Suy nghĩ:* Summary\n> details\n\n---\n\n" + sample;
    expect(
      documentPlan([{ role: "assistant", content: oldAnswer }, ask]).localReply,
    ).toEqual(sample);
    expect(fileStem("../../CON")).toBe("chatPan-CON");
  });
});
describe("native document output", () => {
  it("includes readable Vietnamese, headings and real Word table cells", async () => {
    const [doc] = await renderDocuments(sample, ["docx"]);
    expect(doc.name).toBe("Kế hoạch học tập.docx");
    const html = await mammoth.convertToHtml({ buffer: Buffer.from(doc.data) });
    expect(html.value).toContain("<h1><strong>Kế hoạch học tập</strong></h1>");
    expect(html.value).toContain("<table>");
    expect(html.value).toContain("tiếng Việt");
    expect(html.value).toContain("<td><p>Toán</p></td>");
  });
  it("creates actual PDF and PPTX files with editable slide content", async () => {
    const [pdf, ppt] = await renderDocuments(sample, ["pdf", "pptx"]);
    expect(Buffer.from(pdf.data).subarray(0, 5).toString()).toBe("%PDF-");
    const zip = await JSZip.loadAsync(ppt.data);
    expect(await zip.file("ppt/slides/slide3.xml")!.async("string")).toContain(
      "<a:tbl>",
    );
    expect(zip.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(3);
    expect(await zip.file("ppt/slides/slide2.xml")!.async("string")).toContain(
      "tiếng Việt",
    );
  }, 20000);
  it("keeps numbers, leading zero IDs and literal formulas in Excel, and quotes CSV safely", async () => {
    const [xlsx, csv] = await renderDocuments(
      "| Tên | Tiền | Mã |\n|---|---|---|\n|=1+2| 120 | 0012 |\n|+SUM(A2)| -2 | 0099 |",
      ["xlsx", "csv"],
    );
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(xlsx.data.buffer);
    const sheet = workbook.worksheets[0];
    expect(sheet.getCell("A2").value).toBe("=1+2");
    expect(sheet.getCell("B2").value).toBe(120);
    expect(sheet.getCell("C2").value).toBe("0012");
    const text = Buffer.from(csv.data).toString();
    expect(text).toContain("'=1+2");
    expect(text).toContain("'+SUM(A2)");
    expect(text).toContain('"-2"');
  });
  it("keeps Markdown and text distinct and rejects oversized tables", async () => {
    const [text, md] = await renderDocuments(sample, ["txt", "md"]);
    expect(Buffer.from(md.data).toString()).toBe(sample);
    expect(Buffer.from(text.data).toString()).not.toContain("**");
    await expect(
      renderDocuments("|x".repeat(81) + "|\n" + "|---".repeat(81) + "|", [
        "xlsx",
      ]),
    ).rejects.toThrow(/quá lớn/);
  });
});
