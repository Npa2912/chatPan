import { test, expect } from "@playwright/test";

test("ringed planet and starry sky without a robot or pointer effects", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".guest-note")).toBeVisible();
  await expect(page.locator("svg.orbit")).toBeVisible();
  await expect(page.locator(".sky-view .mist")).toHaveCSS(
    "background-image",
    /pip-sky.webp/,
  );
  const stars = page.locator(".sky-view canvas.stars");
  await expect(stars).toBeVisible();
  const toggle = page.locator(".effects-switch");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(370, 250);
  await page.mouse.move(950, 500, { steps: 6 });
  await expect(
    page.locator("canvas.comet,.pip-slot,.pip-layer,.roller"),
  ).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.locator(".header-new-chat svg")).toBeVisible();
  expect(errors).toEqual([]);
});

test("guest chat keeps the current context in memory only, resets on new chat and reload", async ({
  page,
}) => {
  const requests: unknown[] = [];
  const accountCalls: string[] = [];
  page.on("request", (req) => {
    const path = new URL(req.url()).pathname;
    if (/^\/api\/(chat|conversations|models|folders)(\/|$)/.test(path))
      accountCalls.push(path);
  });
  await page.route("**/api/guest/chat", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      contentType: "application/x-ndjson",
      body:
        JSON.stringify({ delta: "answer-" + requests.length }) +
        '\n{"done":true,"success":true}\n',
    });
  });
  await page.goto("/");
  await expect(page.locator(".guest-note")).toBeVisible();
  const input = page.getByLabel("Tin nhắn", { exact: true });
  const marker = "guest-" + crypto.randomUUID();
  const first = { role: "user", content: marker };
  const followUp = [
    first,
    { role: "assistant", content: "answer-1" },
    { role: "user", content: "Tiếp tục" },
  ];
  const reply = page.locator("article.assistant").last();
  await page.getByRole("button", { name: "Phân tích sâu" }).click();
  await input.fill(marker);
  await input.press("Enter");
  await expect(reply).toContainText("answer-1");
  await input.fill("Tiếp tục");
  await page.getByLabel("Gửi tin nhắn").click();
  await expect(reply).toContainText("answer-2");
  await page.getByLabel("Tạo lại phản hồi").last().click();
  await expect(reply).toContainText("answer-3");
  await expect(page.locator("article.assistant")).toHaveCount(2);
  expect(requests).toEqual([
    { turns: [first], detailed: true },
    { turns: followUp, detailed: true },
    { turns: followUp, detailed: true },
  ]);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain(marker);
  await page.locator(".header-new-chat").click();
  await expect(page.locator("article.message")).toHaveCount(0);
  await input.fill("New question");
  await input.press("Enter");
  await expect(reply).toContainText("answer-4");
  expect(requests[3]).toMatchObject({
    turns: [{ role: "user", content: "New question" }],
  });
  await page.reload();
  await expect(page.locator(".guest-note")).toBeVisible();
  await expect(page.locator("svg.orbit")).toBeVisible();
  await expect(page.locator("article.message")).toHaveCount(0);
  await expect(input).toHaveValue("");
  expect(accountCalls).toEqual([]);
});

test("guest can retry after provider failure without losing the draft", async ({
  page,
}) => {
  await page.route("**/api/guest/chat", async (route) =>
    route.fulfill({ status: 503, json: { error: "Thử lại sau" } }),
  );
  await page.goto("/");
  await expect(page.locator(".guest-note")).toBeVisible();
  const input = page.getByLabel("Tin nhắn", { exact: true });
  await input.fill("Một câu hỏi");
  await input.press("Enter");
  await expect(page.locator(".error-banner[role=alert]")).toContainText(
    "Thử lại sau",
  );
  await expect(input).toHaveValue("Một câu hỏi");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("article.message")).toHaveCount(0);
  await page.route("**/api/guest/chat", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body: '{"delta":"Đã thử lại"}\n{"done":true,"success":true}\n',
    }),
  );
  await input.press("Enter");
  await expect(page.locator("article.assistant")).toContainText("Đã thử lại");
  await expect(page.locator("article.user")).toHaveCount(1);
  await expect(page.locator(".error-banner")).toHaveCount(0);
});
