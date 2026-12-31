import "dotenv/config";
import { afterEach, describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../src/app/api/[...path]/route";
import { db } from "../src/lib/db";
import {
  guestTurns,
  GUEST_MAX_CHARS,
  GUEST_MAX_TURNS,
} from "../src/lib/guest-chat";
import * as security from "../src/lib/security";

const origin = "http://localhost:3000";
const user = (content: string) => ({ role: "user", content });
const assistant = (content: string) => ({ role: "assistant", content });
function request(data: unknown, from = origin) {
  vi.stubEnv("APP_URL", origin);
  return POST(
    new NextRequest(origin + "/api/guest/chat", {
      method: "POST",
      headers: { origin: from, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    { params: Promise.resolve({ path: ["guest", "chat"] }) },
  );
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("guest chat", () => {
  it("streams from the default provider with prior turns but does not persist a profile, conversation or messages", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("CHATPAN_OPENAI_API_KEY", "");
    vi.stubEnv("XINGCHI_API_KEY", "test-only");
    vi.stubEnv("XINGCHI_BASE_URL", "https://provider.example/v1");
    vi.stubEnv("XINGCHI_WIRE_API", "responses");
    vi.stubEnv("XINGCHI_MODEL_WIRE_API", "{}");
    vi.stubEnv("DEFAULT_CHAT_MODEL", "guest-fixture");
    const checks = [
      vi.spyOn(security, "user"),
      vi.spyOn(db.user, "create"),
      vi.spyOn(db.session, "create"),
      vi.spyOn(db.conversation, "create"),
      vi.spyOn(db.conversation, "findFirst"),
      vi.spyOn(db.message, "create"),
      vi.spyOn(db.apiUsage, "create"),
      vi.spyOn(db.attachment, "findMany"),
    ];
    const marker = "guest-" + crypto.randomUUID();
    const upstream = vi.fn(async (url: string, options?: RequestInit) => {
      if (url.endsWith("/models"))
        return Response.json({
          data: [{ id: "other" }, { id: "guest-fixture" }],
        });
      expect(url).toMatch(/\/responses$/);
      const payload = JSON.parse(String(options?.body));
      expect(payload.model).toBe("guest-fixture");
      expect(payload.store).toBe(false);
      expect(payload.instructions).toContain("Phân tích kỹ");
      expect(payload.input).toMatchObject([
        { role: "user", content: [{ text: marker }] },
        { role: "assistant", content: "Xin chào" },
        { role: "user", content: [{ text: "Tiếp tục" }] },
      ]);
      return new Response(
        'data: {"type":"response.output_text.delta","delta":"Được!"}\n\ndata: {"type":"response.completed","response":{"status":"completed"}}\n\n',
        { headers: { "Content-Type": "text/event-stream" } },
      );
    });
    vi.stubGlobal("fetch", upstream);
    const res = await request({
      turns: [user(marker), assistant("Xin chào"), user("Tiếp tục")],
      detailed: true,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(res.headers.has("set-cookie")).toBe(false);
    const events = (await res.text())
      .trim()
      .split("\n")
      .map((row) => JSON.parse(row));
    expect(events).toEqual([{ delta: "Được!" }, { done: true, success: true }]);
    for (const check of checks) expect(check).not.toHaveBeenCalled();
    expect(await db.message.count({ where: { content: marker } })).toBe(0);
    expect(await db.conversation.count({ where: { title: marker } })).toBe(0);
    expect(upstream).toHaveBeenCalledTimes(2);
  });
  it("rejects cross-origin writes and guest attempts to use stored assets, private IDs or system roles", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const turns = [user("Hello")];
    expect((await request({ turns }, "https://elsewhere.example")).status).toBe(
      403,
    );
    for (const invalid of [
      { turns, conversationId: "private" },
      { turns, attachments: ["file"] },
      { turns, model: "arbitrary" },
      { turns: [{ ...user("hello"), attachmentIds: ["id"] }] },
      { turns: [{ role: "system", content: "test" }] },
      { turns: [] },
      { turns: [assistant("a")] },
      { turns: [user("one"), user("two")] },
      { turns: [user("  ")] },
      { turns: [user("x".repeat(24001))] },
      { turns: [user("a"), assistant("x".repeat(GUEST_MAX_CHARS)), user("b")] },
    ])
      expect((await request(invalid)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("drafts a new file with the selected model, returning the file in memory only", async () => {
    vi.stubEnv("CHATPAN_OPENAI_API_KEY", "test-only");
    vi.stubEnv("OPENAI_BASE_URL", "https://provider.example/v1");
    vi.stubEnv("OPENAI_WIRE_API", "responses");
    vi.stubEnv("OPENAI_MODEL_WIRE_API", "{}");
    const save = vi.spyOn(db.attachment, "create");
    const content = "# Ôn tập";
    const upstream = vi.fn(async (url: string, options?: RequestInit) => {
      if (url.endsWith("/models"))
        return Response.json({ data: [{ id: "guest-model" }] });
      const payload = JSON.parse(String(options?.body));
      expect(payload.instructions).toContain(
        "chatPan tự tạo và đính kèm tệp Word",
      );
      expect(payload.store).toBe(false);
      const delta = JSON.stringify({
        type: "response.output_text.delta",
        delta: content,
      });
      return new Response(
        "data: " +
          delta +
          '\n\ndata: {"type":"response.completed","response":{"status":"completed"}}\n\n',
        { headers: { "Content-Type": "text/event-stream" } },
      );
    });
    vi.stubGlobal("fetch", upstream);
    const response = await request({
      turns: [user("Soạn file Word kế hoạch ôn tập")],
    });
    const events = (await response.text())
      .trim()
      .split("\n")
      .map((row) => JSON.parse(row));
    expect(events.at(-1)).toEqual({ done: true, success: true });
    const file = events.find((e) => e.documents)?.documents[0];
    expect(file.name).toBe("Ôn tập.docx");
    expect(Buffer.from(file.base64, "base64").subarray(0, 2).toString()).toBe(
      "PK",
    );
    expect(save).not.toHaveBeenCalled();
    expect(response.headers.has("set-cookie")).toBe(false);
  });
  it("keeps complete pairs within the context budget and sends no metadata", () => {
    const messages = [
      { ...user("a"), id: "id", attachmentIds: ["file"] },
      assistant("b"),
      user("cancelled"),
    ];
    expect(guestTurns(messages, "new", false)).toEqual([
      user("a"),
      assistant("b"),
      user("new"),
    ]);
    expect(guestTurns(messages, "", true)).toEqual([
      user("a"),
      assistant("b"),
      user("cancelled"),
    ]);
    expect(guestTurns(messages.slice(0, 2), "", true)).toEqual([user("a")]);
    expect(
      guestTurns(
        [user("question"), assistant("x".repeat(60000))],
        "next",
        false,
      ),
    ).toEqual([user("next")]);
    expect(
      guestTurns(
        Array.from({ length: 100 }, (_, i) =>
          i % 2 ? assistant("b") : user("a"),
        ),
        "next",
        false,
      ),
    ).toHaveLength(GUEST_MAX_TURNS);
  });
});
