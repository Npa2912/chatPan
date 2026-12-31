import { fileStem, formatInfo, type Format } from "./formats";
import { csv, parseBlocks, plain } from "./content";
import { HttpError } from "../security";

export type GeneratedFile = {
  data: Uint8Array<ArrayBuffer>;
  name: string;
  mime: string;
};
export async function renderDocuments(
  raw: string,
  formats: Format[],
  label?: string,
): Promise<GeneratedFile[]> {
  const text = raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .trim()
    .replace(/^\x60{3}(?:markdown|md)\s*\n([\s\S]*?)\n\x60{3}$/i, "$1");
  const blocks = parseBlocks(text);
  const heading = blocks.find(
    (b) => b.kind === "title" || b.kind === "heading",
  );
  const title = fileStem(
    label?.trim() ||
      (heading
        ? plain(heading)
        : blocks[0].kind === "table"
          ? "Bảng dữ liệu"
          : plain(blocks[0])),
  );
  const files: GeneratedFile[] = [];
  let bytes = 0;
  for (const format of formats) {
    let data: Buffer;
    switch (format) {
      case "docx":
        data = await (await import("./word")).word(blocks, title);
        break;
      case "xlsx":
        data = await (await import("./spreadsheet")).spreadsheet(blocks, title);
        break;
      case "pptx":
        data = await (await import("./slides")).slides(blocks, title);
        break;
      case "pdf":
        data = await (await import("./pdf")).pdf(blocks, title);
        break;
      case "txt":
        data = Buffer.from(blocks.map(plain).join("\n\n"));
        break;
      case "csv":
        data = Buffer.from(csv(blocks));
        break;
      case "md":
        data = Buffer.from(text);
        break;
    }
    bytes += data.byteLength;
    if (bytes > 8 * 1024 * 1024)
      throw new HttpError(
        413,
        "Tổng dung lượng vượt quá 8 MB. Hãy chia nhỏ tài liệu.",
      );
    files.push({
      name: title + "." + format,
      mime: formatInfo[format].mime,
      data: new Uint8Array(data),
    });
  }
  return files;
}
