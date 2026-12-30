import { describe, it, expect } from "vitest";
import sharp from "sharp";
import { parseUpload } from "../src/lib/uploads";
describe("Secure upload parsing", () => {
  it("extracts actual UTF-8 document content", async () => {
    const result = await parseUpload(
      new File(["Xin chào, chatPan"], "hello.txt", { type: "text/plain" }),
    );
    expect(result.text).toBe("Xin chào, chatPan");
  });
  it("rejects an executable disguised as an image", async () => {
    await expect(
      parseUpload(
        new File(["not an image"], "evil.png", { type: "image/png" }),
      ),
    ).rejects.toThrow("Ảnh không hợp lệ");
  });
  it("re-encodes valid image and strips unsafe original payload", async () => {
    const png = await sharp({
      create: { width: 10, height: 10, channels: 3, background: "red" },
    })
      .png()
      .toBuffer();
    const result = await parseUpload(
      new File([new Uint8Array(png)], "red.png", { type: "image/png" }),
    );
    expect(result.mime).toBe("image/webp");
    expect((await sharp(result.data).metadata()).format).toBe("webp");
  });
  it("rejects oversized uploads", async () => {
    await expect(
      parseUpload(new File([new Uint8Array(8 * 1024 * 1024 + 1)], "large.txt")),
    ).rejects.toThrow("8 MB");
  });
  it("rejects unsupported HTML", async () => {
    await expect(
      parseUpload(new File(["<script>alert(1)</script>"], "page.html")),
    ).rejects.toThrow("Hỗ trợ");
  });
});

it("loads actual XLSX workbooks including Vietnamese text and numbers", async () => {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet("Học tập").addRow(["Số bài", 12]);
  const bytes = await workbook.xlsx.writeBuffer();
  const file = await parseUpload(
    new File([new Uint8Array(bytes)], "test.xlsx"),
  );
  expect(file.text).toContain("Học tập");
  expect(file.text).toContain("Số bài");
  expect(file.text).toContain("12");
});

it.each(["\0binary", "  "])(
  "rejects unreadable or empty text instead of persisting it",
  async (text) => {
    await expect(
      parseUpload(new File([text], "test.txt")),
    ).rejects.toMatchObject({ status: 400 });
  },
);

it("reads a small valid text PDF and preserves the bytes for download", async () => {
  const content = "BT /F1 14 Tf 20 60 Td (ChatPan test) Tj ET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 200 100] /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + content.length + " >>\nstream\n" + content + "endstream",
  ];
  let pdf = "%PDF-1.4\n";
  let xref = "xref\n0 6\n0000000000 65535 f \n";
  objects.forEach((object, index) => {
    xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += index + 1 + " 0 obj\n" + object + "\nendobj\n";
  });
  pdf +=
    xref +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF\n";
  const result = await parseUpload(
    new File([pdf], "sample.pdf", { type: "application/pdf" }),
  );
  expect(result.text).toContain("ChatPan test");
  expect(result.data.toString()).toEqual(pdf);
});
