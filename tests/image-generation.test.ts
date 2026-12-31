import "dotenv/config";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  vi,
} from "vitest";
import sharp from "sharp";
import { NextRequest } from "next/server";
import { db } from "../src/lib/db";
import * as security from "../src/lib/security";
import { POST, GET } from "../src/app/api/[...path]/route";
import { wantsImage } from "../src/lib/image-intent";
import { generateImage } from "../src/lib/image-generation";

let account: Awaited<ReturnType<typeof db.user.create>>;
let conversationId: string;
let png: Buffer;
beforeAll(async () => {
  account = await db.user.create({
    data: {
      email: `image-test-${Date.now()}@example.com`,
      name: "Image test",
      password: "not-a-login-hash",
    },
  });
  png = await sharp({
    create: { width: 32, height: 32, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
});
beforeEach(async () => {
  conversationId = (
    await db.conversation.create({ data: { userId: account.id } })
  ).id;
  vi.spyOn(security, "user").mockResolvedValue(account);
  vi.stubEnv("IMAGE_MODEL", "");
  vi.stubEnv("IMAGE_BASE_URL", "");
  vi.stubEnv("IMAGE_API_KEY", "");
  vi.stubEnv("CHATPAN_OPENAI_API_KEY", "test-only");
  vi.stubEnv("OPENAI_BASE_URL", "https://api.openai.com/v1");
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "gpt-image-2.6-sunburst");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
afterAll(async () => {
  await db.rateLimit.deleteMany({ where: { key: { endsWith: account.id } } });
  await db.user.delete({ where: { id: account.id } });
  await db.$disconnect();
});
function send(data: Record<string, unknown> = {}) {
  return POST(
    new NextRequest("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversationId,
        content: "tạo ảnh wukong 3D đẹp",
        ...data,
      }),
    }),
    { params: Promise.resolve({ path: ["chat"] }) },
  );
}
function mockImage() {
  const fetch = vi.fn<
    (_url: string, _options: RequestInit) => Promise<Response>
  >(async () =>
    Response.json({ data: [{ b64_json: png.toString("base64") }] }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
it("routes direct image requests, but keeps explanatory questions as text", () => {
  for (const text of [
    "tạo ảnh wukong 3D đẹp",
    "Hãy vẽ một bức tranh con mèo",
    "create an image of a cat",
  ])
    expect(wantsImage(text)).toBe(true);
  for (const text of [
    "Làm sao để tạo ảnh?",
    "Giải thích API tạo ảnh",
    "Don't create an image",
  ])
    expect(wantsImage(text)).toBe(false);
  expect(wantsImage("A red cat", "image")).toBe(true);
  expect(wantsImage("tạo ảnh mèo", "text")).toBe(false);
});
it("generates an actual image via mocked upstream, persists chat/history, and protects image access", async () => {
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "");
  const fetch = mockImage();
  const response = await send({ content: "taoj anhr messi" });
  expect(response.status).toBe(200);
  const event = JSON.parse(await response.text());
  expect(event.success).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe(
    "https://api.openai.com/v1/images/generations",
  );
  const requestBody = JSON.parse(
    (fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string,
  );
  expect(requestBody).toMatchObject({
    model: "gpt-image-2.6-sunburst",
    prompt: "taoj anhr messi",
    n: 1,
  });
  expect(requestBody).not.toHaveProperty("response_format");
  const history = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
  expect(history.map((m) => m.role)).toEqual(["user", "assistant"]);
  expect(history[1].content).toContain(`/api/images/${event.imageId}`);
  const saved = await db.generatedImage.findUniqueOrThrow({
    where: { id: event.imageId },
  });
  expect((await sharp(saved.data).metadata()).format).toBe("webp");
  const get = () =>
    GET(
      new NextRequest(
        `http://localhost:3000/api/images/${event.imageId}?download=1`,
      ),
      { params: Promise.resolve({ path: ["images", event.imageId] }) },
    );
  expect((await get()).headers.get("content-disposition")).toContain(
    "attachment",
  );
  vi.spyOn(security, "user").mockResolvedValue({
    ...account,
    id: "another-user",
  });
  expect((await get()).status).toBe(404);
  expect(await db.chatLease.count({ where: { conversationId } })).toBe(0);
});
it("explains the retired model setting without sending a request", async () => {
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "gpt-image-1");
  const fetch = mockImage();
  await expect(
    generateImage("cat", new AbortController().signal),
  ).rejects.toThrow("gpt-image-2.6-sunburst");
  expect(fetch).not.toHaveBeenCalled();
});
it("supports the latest ChatGPT image alias without an unsupported response_format", async () => {
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "chatgpt-image-latest");
  const fetch = mockImage();
  await generateImage("cat", new AbortController().signal);
  const body = JSON.parse(fetch.mock.calls[0][1].body as string);
  expect(body.model).toBe("chatgpt-image-latest");
  expect(body).not.toHaveProperty("response_format");
});
it("supports explicit image mode without a chat model and preserves images when regeneration fails", async () => {
  mockImage();
  expect((await send({ content: "A red cat", task: "image" })).status).toBe(
    200,
  );
  const original = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ error: { code: "permission_denied" } }, { status: 403 }),
    ),
  );
  expect((await send({ content: "", regenerate: true })).status).toBe(502);
  expect(
    await db.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
    }),
  ).toEqual(original);
  expect(await db.chatLease.count({ where: { conversationId } })).toBe(0);
});
it("rejects another user's conversation and missing configuration without calling upstream", async () => {
  const fetch = mockImage();
  expect((await send({ conversationId: "not-owned" })).status).toBe(404);
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "");
  vi.stubEnv("CHATPAN_OPENAI_API_KEY", "");
  vi.stubEnv("OPENAI_API_KEY", "");
  vi.stubEnv("XINGCHI_API_KEY", "");
  expect((await send()).status).toBe(503);
  expect(fetch).not.toHaveBeenCalled();
  expect(await db.message.count({ where: { conversationId } })).toBe(0);
  expect(await db.chatLease.count({ where: { conversationId } })).toBe(0);
});
it("rejects invalid image bytes and requests base64 from legacy image models", async () => {
  vi.stubEnv("DEFAULT_IMAGE_MODEL", "dall-e-3");
  const fetch = vi.fn<
    (_url: string, _options: RequestInit) => Promise<Response>
  >(async () =>
    Response.json({
      data: [{ b64_json: Buffer.from("not an image").toString("base64") }],
    }),
  );
  vi.stubGlobal("fetch", fetch);
  await expect(
    generateImage("cat", new AbortController().signal),
  ).rejects.toThrow("tệp ảnh hợp lệ");
  expect(
    JSON.parse((fetch.mock.calls[0][1] as RequestInit).body as string)
      .response_format,
  ).toBe("b64_json");
});

it("uses the separately configured image endpoint and model before legacy defaults", async () => {
  vi.stubEnv("IMAGE_MODEL", "illustration-v1");
  vi.stubEnv("IMAGE_BASE_URL", "https://images.example/v1");
  vi.stubEnv("IMAGE_API_KEY", "fixture-img");
  const request = mockImage();
  const image = await generateImage("cat", new AbortController().signal);
  expect(image.model).toBe("illustration-v1");
  expect(request.mock.calls[0][0]).toBe(
    "https://images.example/v1/images/generations",
  );
  expect(request.mock.calls[0][1].headers).toMatchObject({
    Authorization: "Bearer fixture-img",
  });
});
it("accepts same-origin image URLs and refuses to follow off-site URLs", async () => {
  vi.stubEnv("IMAGE_MODEL", "illustration-v1");
  vi.stubEnv("IMAGE_BASE_URL", "https://images.example/v1");
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ data: [{ url: "https://images.example/img" }] }),
    )
    .mockResolvedValueOnce(new Response(new Uint8Array(png)))
    .mockResolvedValueOnce(
      Response.json({ data: [{ url: "https://other.example/img" }] }),
    );
  vi.stubGlobal("fetch", request);
  const signal = new AbortController().signal;
  expect((await generateImage("cat", signal)).model).toBe("illustration-v1");
  await expect(generateImage("cat", signal)).rejects.toMatchObject({
    status: 502,
  });
  expect(request).toHaveBeenCalledTimes(3);
});
it("supports explicitly selected Pollinations without sending an API credential", async () => {
  vi.stubEnv("IMAGE_MODEL", "pollinations/default");
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response(new Uint8Array(png)));
  vi.stubGlobal("fetch", request);
  const image = await generateImage("a cat", new AbortController().signal);
  expect(image.model).toBe("pollinations/default");
  expect(request.mock.calls[0][0]).toContain(
    "https://image.pollinations.ai/prompt/a%20cat",
  );
  expect(request.mock.calls[0][1].headers).toBeUndefined();
});
