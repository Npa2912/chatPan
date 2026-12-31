import "dotenv/config";
import { test, expect } from "@playwright/test";
import mammoth from "mammoth";
import { db } from "../../src/lib/db";
import { readFile } from "node:fs/promises";

const origin = "http://localhost:3000";
const previous =
  "# Kế hoạch ôn tập\n\n## Lịch học\n\n| Ngày | Việc |\n|---|---|\n| Thứ hai | Ôn tiếng Việt |";
const ask = "gửi file word cho t";

test("guests can download a real docx from the previous reply and manually export it to PDF on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  // Only the initial text comes from a fixture. The next request and file generation run in the app.
  await page.route(
    "**/api/guest/chat",
    (route) =>
      route.fulfill({
        contentType: "application/x-ndjson",
        body:
          JSON.stringify({ delta: previous }) +
          '\n{"done":true,"success":true}\n',
      }),
    { times: 1 },
  );
  await page.goto("/");
  await expect(page.locator(".guest-note")).toBeVisible();
  const input = page.getByLabel("Tin nhắn", { exact: true });
  await input.fill("Lập lịch học");
  await input.press("Enter");
  await expect(page.locator("article.assistant")).toContainText(
    "Ôn tiếng Việt",
  );
  await input.fill(ask);
  await input.press("Enter");
  const card = page.locator(".file-card");
  await expect(card).toContainText("Kế hoạch ôn tập.docx");
  const [word] = await Promise.all([
    page.waitForEvent("download"),
    card.getByRole("button").click(),
  ]);
  expect(word.suggestedFilename()).toBe("Kế hoạch ôn tập.docx");
  const file = await mammoth.extractRawText({
    buffer: await readFile(await word.path()),
  });
  expect(file.value).toContain("Ôn tiếng Việt");
  await page.getByText("Xem nội dung").click();
  await expect(page.locator(".file-preview-content")).toContainText(
    "Ôn tiếng Việt",
  );
  await page.getByRole("button", { name: "Xuất tệp" }).last().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /PDF/ }).click();
  await dialog.getByRole("textbox").fill("Lịch học");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  const [pdf] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: "Tải xuống" }).click(),
  ]);
  expect(pdf.suggestedFilename()).toBe("Lịch học.pdf");
  expect((await readFile(await pdf.path())).subarray(0, 5).toString()).toBe(
    "%PDF-",
  );
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain("Kế hoạch ôn tập");
  await page.reload();
  await expect(page.locator(".guest-note")).toBeVisible();
  await expect(card).toHaveCount(0);
});

test("created files belong to the signed-in user, survive reload, and disappear from cards on deletion", async ({
  page,
  playwright,
}) => {
  const other = await playwright.request.newContext({ baseURL: origin });
  const email = () => crypto.randomUUID() + "@example.test";
  const accounts = [email(), email()];
  try {
    for (const [i, ctx] of [page.request, other].entries()) {
      const registration = await ctx.post("/api/auth/register", {
        headers: { origin },
        data: {
          name: "Test User",
          email: accounts[i],
          password: "Test-password-2026!",
        },
      });
      expect(registration.status()).toBe(200);
    }
    const user = await (await page.request.get("/api/me")).json();
    const conv = await db.conversation.create({
      data: {
        userId: user.id,
        title: "Lịch học",
        messages: { create: { role: "assistant", content: previous } },
      },
    });
    const response = await page.request.post("/api/chat", {
      headers: { origin },
      data: { conversationId: conv.id, content: ask },
    });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('"success":true');
    const files = await (await page.request.get("/api/files")).json();
    expect(files).toHaveLength(1);
    const url = "/api/files/" + files[0].id;
    expect((await other.get(url)).status()).toBe(404);
    expect((await other.delete(url, { headers: { origin } })).status()).toBe(
      404,
    );
    const own = await page.request.get(url);
    expect(own.headers()["content-disposition"]).toContain("attachment");
    expect(own.headers()["cache-control"]).toContain("no-store");
    expect(
      (await mammoth.extractRawText({ buffer: await own.body() })).value,
    ).toContain("Ôn tiếng Việt");
    expect(await db.apiUsage.count({ where: { userId: user.id } })).toBe(0);
    await page.goto("/");
    await page.locator(".history-item").getByText("Lịch học").click();
    await expect(page.locator(".file-card a")).toHaveAttribute("href", url);
    await page.reload();
    await page.locator(".history-item").getByText("Lịch học").click();
    await expect(page.locator(".file-card a")).toHaveAttribute("href", url);
    expect(
      (await page.request.delete(url, { headers: { origin } })).ok(),
    ).toBeTruthy();
    await page.reload();
    await page.locator(".history-item").getByText("Lịch học").click();
    await expect(page.locator("article.assistant")).toHaveCount(2);
    await expect(page.locator(".file-card")).toHaveCount(0);
    await expect(page.locator("article.assistant").last()).toContainText(
      "Ôn tiếng Việt",
    );
  } finally {
    await other.dispose();
    await db.user.deleteMany({ where: { email: { in: accounts } } });
  }
});

test("exports reject foreign origins, unsafe formats and any reference to stored file IDs", async ({
  request,
}) => {
  const data = { content: "Text", format: "txt" };
  const send = (body: unknown, from = origin) =>
    request.post("/api/exports", {
      headers: { origin: from },
      data: body as Record<string, unknown>,
    });
  expect((await send(data, "https://other.example")).status()).toBe(403);
  for (const item of [
    { ...data, format: "html" },
    { ...data, attachmentIds: ["id"] },
    { ...data, content: " " },
    { ...data, format: "__proto__" },
  ]) {
    expect((await send(item)).status()).toBe(400);
  }
});
