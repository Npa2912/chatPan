import { describe, expect, it } from "vitest";
import { pipGreeting, pipName, pipPersona } from "../src/lib/pip-persona";

describe("Píp account personalization", () => {
  it("uses the Vietnamese given name without changing accents or case", () => {
    expect(pipName("Nguyễn Văn An")).toBe("An");
    expect(pipGreeting("  Trần Thị Nhung  ")).toBe("Hello Nhung!");
    expect(pipGreeting("Nguyễn Thị Hương")).toBe("Hello Hương!");
    expect(pipGreeting("An")).toBe("Hello An!");
  });
  it("uses only the account's current name and tells the model to address it", () => {
    expect(pipPersona("Nguyễn Văn An")).toContain('"An"');
    expect(pipPersona("Nhung")).toContain('"Nhung"');
    expect(pipPersona("Nhung")).not.toContain('"An"');
    expect(pipPersona("Nhung")).toContain("tự xưng Píp");
  });
  it("falls back safely for guests and instruction-like names", () => {
    expect(pipGreeting()).toBe("Hello!");
    expect(pipName("<script>alert(1)</script>")).toBeNull();
    expect(pipName("a".repeat(41))).toBeNull();
    expect(pipPersona()).toContain("gọi người dùng là bạn");
  });
});

it("adds the authenticated name to the actual system message on every request", async () => {
  const { chatContext } = await import("../src/lib/chat-context");
  const history = [
    {
      role: "user",
      content: "Xin chào",
      attachmentIds: [],
      imageMode: "vision",
    },
  ];
  const an = await chatContext(
    history,
    "fixture-an",
    undefined,
    false,
    "Nguyễn Văn An",
  );
  const nhung = await chatContext(
    history,
    "fixture-nhung",
    undefined,
    true,
    "Trần Thị Nhung",
  );
  expect(an[0]).toMatchObject({ role: "system" });
  expect(an[0].content).toContain('"An"');
  expect(nhung[0].content).toContain('"Nhung"');
  expect(nhung[0].content).not.toContain('"An"');
  expect(nhung[0].content).toContain("Phân tích kỹ");
});
