export const formats = [
  "docx",
  "pdf",
  "xlsx",
  "pptx",
  "csv",
  "txt",
  "md",
] as const;
export type Format = (typeof formats)[number];
export const formatInfo = {
  docx: {
    label: "Word",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  pdf: { label: "PDF", mime: "application/pdf" },
  xlsx: {
    label: "Excel",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
  pptx: {
    label: "PowerPoint",
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  csv: { label: "CSV", mime: "text/csv;charset=utf-8" },
  txt: { label: "Văn bản", mime: "text/plain;charset=utf-8" },
  md: { label: "Markdown", mime: "text/markdown;charset=utf-8" },
} as const;

export type DocumentLink = {
  name: string;
  mime: string;
  id?: string;
  base64?: string;
};
export function fileStem(text: string) {
  const name = text
    .normalize("NFC")
    .split(/\r?\n/)
    .find((line) => line.trim())
    ?.replace(/^\s*(?:#+\s*|\*\*)/, "")
    .replace(/[^\p{L}\p{N}_ ()-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  const stem = Array.from(name || "chatPan")
    .slice(0, 65)
    .join("")
    .trim();
  return /^(?:con|prn|aux|nul|com\d|lpt\d)$/i.test(stem)
    ? "chatPan-" + stem
    : stem;
}
function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
const aliases: Record<Format, RegExp> = {
  docx: /\b(?:word|docx?)\b/g,
  pdf: /\bpdf\b/g,
  xlsx: /\b(?:excel|xlsx?|bang tinh|spreadsheet)\b/g,
  pptx: /\b(?:power\s?point|pptx?|slides?|bai trinh chieu)\b/g,
  csv: /\bcsv\b/g,
  txt: /\b(?:txt|plain text|(?:file|tep) van ban)\b/g,
  md: /\b(?:markdown|md)\b/g,
};

// Match export instructions, not how-to questions, negations or mentions in prose.
export function requestedFormats(prompt: string): Format[] {
  const q = fold(
    prompt.length > 2400
      ? prompt.slice(0, 1200) + " ; " + prompt.slice(-1200)
      : prompt,
  );
  if (
    !q ||
    /^(?:huong dan|cach|lam (?:sao|the nao)|how (?:to|do|can)|what is|why|tai sao|vi sao|chi (?:t|toi|minh) cach|giai thich|viet (?:code|ma|script)|so sanh)\b/.test(
      q,
    ) ||
    /\b(?:dung|khong|ko|k|chua|do not|don't)\s+(?:(?:can|muon|hay) )?(?:gui|xuat|tao|lam|can file|dinh kem|export|send|create)\b/.test(
      q,
    ) ||
    /\b(?:file |tep )?(?:word|docx?|pdf|excel|xlsx?|powerpoint|pptx?|csv|txt|markdown) (?:la gi|nhu the nao|dung de lam gi|khac gi)\b/.test(
      q,
    )
  )
    return [];
  const found = formats
    .flatMap((format) => {
      const match = q.matchAll(aliases[format]).next().value;
      if (!match) return [];
      const prefix = q
        .slice(0, match.index)
        .trimEnd()
        .replace(/\.$/, "")
        .trimEnd();
      if (
        /\b(?:huong dan|cach|viet (?:code|ma|script)|how to)\b[^.,;!?]{0,50}$/.test(
          prefix,
        ) &&
        !/\b(?:va |roi |sau do )?(?:xuat|gui) (?:ra |cho (?:toi|t) )?(?:file |tep )?$/.test(
          prefix + " ",
        )
      )
        return [];
      if (
        !prefix ||
        /(?:^|\b)(?:xuat|gui|cho|tao|viet|lam|soan|chuyen|luu|dinh kem|tai|can|muon|thiet ke|dong goi|export|send|make|create|generate|download|convert|give|save)\b[^.!?;]{0,115}$/.test(
          prefix,
        ) ||
        /\b(?:thanh|sang|duoi dang|dinh dang|dang file|ra file|as a|as an|as|into)\b.{0,18}$/.test(
          prefix,
        ) ||
        /^(?:mot |1 )?(?:file|tep)$/.test(prefix)
      )
        return [{ format, index: match.index }];
      return [];
    })
    .sort((a, b) => a.index - b.index);
  const result = found
    .filter(({ index }, i) => {
      const before = q.slice(0, index);
      // "Chuyển file Word sang PDF" names the input first.
      if (
        i === 0 &&
        found.length > 1 &&
        /\b(?:sang|thanh|into|to)\b/.test(q.slice(index, found[1].index))
      )
        return false;
      if (
        /\b(?:tu|doc|mo|trong|su dung|sua loi|cai dat|cai|hoc|ve|in|using|about|from|how to use) (?:file |tep |microsoft )?\.?$/.test(
          before,
        )
      )
        return false;
      if (
        /(?:khong can|bo qua|tru|khong lay|khong gui|dung gui|khong phai) (?:file |tep )?$/.test(
          before,
        )
      )
        return false;
      return true;
    })
    .map((v) => v.format);
  if (!result.length) return [];
  if (
    !/\b(?:file|tep|xuat|gui|tao|lam|soan|chuyen|dinh dang|thanh|sang|dinh kem|thiet ke|tai|luu|cho|can|muon|send|create|export|download|generate|convert|make|save|give)\b/.test(
      q,
    ) &&
    q.split(" ").length > 2
  )
    return [];
  return result.slice(0, 3);
}

export function simpleExport(prompt: string) {
  let rest = fold(prompt);
  for (const expr of Object.values(aliases)) rest = rest.replace(expr, " ");
  return !rest
    .replace(
      /\b(?:pip|ban|hay|lam on|toi|minh|t|to|m|em|anh|chi|muon|can|tao|xuat|gui|soan|lam|chuyen|luu|dua|dinh kem|cho|giup|dum|ho|file|tep|mot|1|ban|thanh|ra|sang|dang|dinh dang|duoi|noi dung|cau tra loi|tren|do|nay|vua roi|vua xong|nhu vay|va|di|voi|nhe|nha|luon|lai|dc|duoc|ko|khong|please|send|as|a|an|the|me|this|that|into|to|export|convert|document|download|it|and|create|make|give)\b/g,
      "",
    )
    .replace(/[\s.,!?:+&/-]/g, "");
}

// Older conversations may have the provider's displayed summary prefixed to the answer.
export function answerBody(content: string) {
  return content.replace(
    /^> \*Suy nghĩ:\* [^\n]*(?:\n> [^\n]*)*\n\n---\n\n/,
    "",
  );
}
