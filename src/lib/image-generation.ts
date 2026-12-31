import sharp from "sharp";
import { provider } from "./provider";
import { HttpError } from "./security";

async function tryOpenAiCompatibleImage(prompt: string, signal: AbortSignal) {
  const base = (process.env.IMAGE_BASE_URL || process.env.OPENAI_BASE_URL || "")
    .trim()
    .replace(/\/$/, "");
  const key = (
    process.env.IMAGE_API_KEY ||
    process.env.CHATPAN_OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();
  const model = (process.env.IMAGE_MODEL || "").trim();

  if (!model || model === "pollinations/default") return null;
  if (!base || !key)
    throw new HttpError(503, "Thiếu địa chỉ hoặc khóa API tạo ảnh.");
  const endpoint = URL.parse(base);
  if (
    !endpoint ||
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash
  )
    throw new HttpError(503, "Cấu hình địa chỉ tạo ảnh không hợp lệ.");

  const timeout = AbortSignal.timeout(90000);
  const res = await fetch(`${base}/images/generations`, {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt,
      n: 1,
      size: "1024x1024",
      ...(/^(?:gpt-image-|chatgpt-image-)/i.test(model)
        ? {}
        : { response_format: "b64_json" }),
    }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (!res.ok) {
    await res.body?.cancel();
    throw new HttpError(
      502,
      `API tạo ảnh trả lỗi (HTTP ${res.status}). Kiểm tra model/key tạo ảnh.`,
    );
  }

  return readImage(res, model, signal, endpoint.origin);
}

async function limitedImageBytes(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) throw new HttpError(502, "Nhà cung cấp không trả dữ liệu ảnh.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 24 * 1024 * 1024) {
        await reader.cancel();
        throw new HttpError(502, "Ảnh trả về quá lớn.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

async function readImage(
  response: Response,
  model: string,
  signal: AbortSignal,
  origin?: string,
) {
  const bytes = await limitedImageBytes(response);
  let item;
  try {
    item = JSON.parse(bytes.toString("utf8"))?.data?.[0];
  } catch {
    throw new HttpError(502, "Nhà cung cấp trả dữ liệu ảnh không hợp lệ.");
  }
  let raw: Buffer;
  if (typeof item?.b64_json === "string" && item.b64_json)
    raw = Buffer.from(item.b64_json, "base64");
  else if (origin && typeof item?.url === "string") {
    const url = URL.parse(item.url, origin);
    if (
      !url ||
      url.origin !== origin ||
      url.protocol !== "https:" ||
      url.username ||
      url.password
    )
      throw new HttpError(
        502,
        "URL ảnh không thuộc máy chủ tạo ảnh đã cấu hình.",
      );
    const file = await fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(90000)]),
      redirect: "error",
    });
    if (!file.ok) throw new HttpError(502, "Không tải được ảnh từ URL.");
    raw = await limitedImageBytes(file);
  } else throw new HttpError(502, "Nhà cung cấp chưa trả dữ liệu ảnh hợp lệ.");
  return encodeWebp(raw, model, signal);
}

async function encodeWebp(raw: Buffer, model: string, signal: AbortSignal) {
  if (raw.length > 16 * 1024 * 1024)
    throw new HttpError(502, "Ảnh trả về quá lớn.");
  let data: Buffer;
  try {
    data = await sharp(raw, { limitInputPixels: 25000000 }).webp().toBuffer();
  } catch {
    throw new HttpError(502, "Nhà cung cấp không trả tệp ảnh hợp lệ.");
  }
  signal.throwIfAborted();
  return { model, data: new Uint8Array(data) };
}

async function configuredImage(prompt: string, signal: AbortSignal) {
  const model =
    process.env.DEFAULT_IMAGE_MODEL?.trim() ||
    (process.env.CHATPAN_OPENAI_API_KEY || process.env.OPENAI_API_KEY
      ? "gpt-image-2.6-sunburst"
      : undefined);
  if (!model)
    throw new HttpError(
      503,
      "Chưa cấu hình model tạo ảnh. Quản trị viên cần đặt DEFAULT_IMAGE_MODEL và API key có quyền tạo ảnh trên server.",
    );
  if (model === "gpt-image-1")
    throw new HttpError(
      503,
      "gpt-image-1 đã ngừng hoạt động từ 23/10/2026. Đổi DEFAULT_IMAGE_MODEL=gpt-image-2.6-sunburst trong cấu hình server rồi khởi động lại.",
    );
  const response = await provider(
    "images/generations",
    {
      model,
      prompt,
      n: 1,
      size: "1024x1024",
      // GPT Image returns base64 by default and does not accept response_format.
      ...(/^(?:gpt-image-|chatgpt-image-)/i.test(model)
        ? {}
        : { response_format: "b64_json" }),
    },
    signal,
  );
  return readImage(response, model, signal);
}

export async function generateImage(prompt: string, signal: AbortSignal) {
  const direct = await tryOpenAiCompatibleImage(prompt, signal);
  if (direct) {
    signal.throwIfAborted();
    return direct;
  }

  const pollKey = (process.env.POLLINATIONS_API_KEY || "").trim();
  if (process.env.IMAGE_MODEL?.trim() !== "pollinations/default")
    return configuredImage(prompt, signal);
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
    throw new HttpError(
      502,
      `Máy chủ tạo ảnh trả lỗi (HTTP ${response.status}).`,
    );
  }

  return encodeWebp(
    await limitedImageBytes(response),
    "pollinations/default",
    signal,
  );
}
