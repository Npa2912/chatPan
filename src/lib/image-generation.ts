import sharp from "sharp";
import { HttpError } from "./security";

async function tryOpenAiCompatibleImage(prompt: string, signal: AbortSignal) {
  const base = (
    process.env.IMAGE_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    ""
  )
    .trim()
    .replace(/\/$/, "");
  const key = (
    process.env.IMAGE_API_KEY ||
    process.env.CHATPAN_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();
  const model = (process.env.IMAGE_MODEL || "").trim();

  if (!base || !key || !model) return null;

  const timeout = AbortSignal.timeout(90000);
  const res = await fetch(`${base}/images/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt,
      n: 1,
      size: "1024x1024",
      response_format: "b64_json",
    }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    console.error("IMG_OPENAI_ERR:", res.status, err.slice(0, 200));
    throw new HttpError(
      502,
      `API tạo ảnh trả lỗi (HTTP ${res.status}). Kiểm tra model/key tạo ảnh.`,
    );
  }

  const json = (await res.json().catch(() => null)) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  } | null;
  const item = json?.data?.[0];

  let raw: Buffer;
  if (item?.b64_json) {
    raw = Buffer.from(item.b64_json, "base64");
  } else if (item?.url) {
    const imgRes = await fetch(item.url, { signal });
    if (!imgRes.ok) throw new HttpError(502, "Không tải được ảnh từ URL.");
    raw = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new HttpError(502, "API tạo ảnh không trả dữ liệu hợp lệ.");
  }

  const webp = await sharp(raw, { limitInputPixels: 25000000 }).webp().toBuffer();
  return { model, data: new Uint8Array(webp) };
}

export async function generateImage(prompt: string, signal: AbortSignal) {
  const direct = await tryOpenAiCompatibleImage(prompt, signal);
  if (direct) {
    signal.throwIfAborted();
    return direct;
  }

  const pollKey = (process.env.POLLINATIONS_API_KEY || "").trim();
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&seed=${Date.now()}`;
  const timeout = AbortSignal.timeout(90000);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: pollKey ? { Authorization: `Bearer ${pollKey}` } : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch {
    if (signal?.aborted) throw signal.reason;
    throw new HttpError(504, "Tạo ảnh quá thời gian cho phép.");
  }

  if (response.status === 402) {
    throw new HttpError(
      402,
      "Pollinations yêu cầu số dư/API key (HTTP 402). Đặt IMAGE_BASE_URL, IMAGE_API_KEY, IMAGE_MODEL trong .env.local để dùng nguồn ảnh khác.",
    );
  }
  if (!response.ok) {
    throw new HttpError(502, `Máy chủ tạo ảnh trả lỗi (HTTP ${response.status}).`);
  }

  const raw = Buffer.from(await response.arrayBuffer());
  if (!raw.length) throw new HttpError(502, "Tệp ảnh trả về rỗng.");

  let data: Buffer;
  try {
    data = await sharp(raw, { limitInputPixels: 25000000 }).webp().toBuffer();
  } catch {
    throw new HttpError(502, "Không thể xử lý tệp ảnh trả về.");
  }

  signal.throwIfAborted();
  return { model: "pollinations/default", data: new Uint8Array(data) };
}
