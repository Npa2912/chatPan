import { expect, test } from "@playwright/test";

// Real browser + actual ChatPan UI; auth/chat responses are fixtures, no provider charges.
test("Píp greets the current account, tumbles, pulls once, and keeps normal chat", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.defineProperty(window, "pipSpoken", { value: spoken });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speaking: false,
        getVoices: () => [],
        cancel: () => {},
        speak: (u: SpeechSynthesisUtterance) => spoken.push(u.text),
      },
    });
  });
  let name = "Nguyễn Văn An";
  const messages: object[] = [];
  let chatCalls = 0;
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    let json: unknown = [];
    if (path === "/api/me")
      json = {
        id: "fixture",
        name,
        email: "fixture@example.test",
        role: "user",
        verified: true,
        settings: { systemPrompt: "" },
      };
    if (path === "/api/models") json = [{ id: "fixture-model", default: true }];
    if (path === "/api/models/validate")
      json = { id: "fixture-model", access: "verified" };
    if (path === "/api/conversations" && route.request().method() === "POST")
      json = { id: "c1" };
    if (path === "/api/conversations/c1") json = { id: "c1", messages };
    if (path === "/api/chat") {
      chatCalls++;
      const input = route.request().postDataJSON();
      messages.push(
        {
          id: `u${chatCalls}`,
          role: "user",
          content: input.content,
          attachmentIds: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: `a${chatCalls}`,
          role: "assistant",
          content: `Píp chào ${name.split(" ").at(-1)}!`,
          attachmentIds: [],
          createdAt: new Date().toISOString(),
        },
      );
      return route.fulfill({
        status: 200,
        contentType: "application/x-ndjson",
        body:
          JSON.stringify({ delta: `Píp chào ${name.split(" ").at(-1)}!` }) +
          "\n" +
          JSON.stringify({ done: true, success: true }) +
          "\n",
      });
    }
    return route.fulfill({ json });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mọi ý tưởng bắt đầu từ đây." }),
  ).toBeVisible();
  await expect(page.locator(".pip-layer #hi text")).toHaveText("Hello An!");
  await page.getByRole("button", { name: "Chào Píp: Hello An!" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { pipSpoken: string[] }).pipSpoken,
      ),
    )
    .toContain("Hello An!");
  await page.getByRole("button", { name: "Chào Píp: Hello An!" }).dblclick();
  await expect(page.locator(".pip-layer")).toHaveAttribute(
    "data-pose",
    "tumble",
  );
  await expect(page.locator(".pip-layer")).toHaveAttribute(
    "data-pose",
    "idle",
    { timeout: 5000 },
  );
  await page.getByRole("textbox", { name: "Tin nhắn" }).fill("Xin chào");
  await page.getByRole("button", { name: "Gửi tin nhắn" }).click();
  await expect(page.locator(".pip-stage")).toHaveClass(/pull/);
  // The curtain contains the live thread, and sending is independent of the animation.
  await expect(page.locator(".pull .descending .message.user")).toContainText(
    "Xin chào",
  );
  await expect(
    page.locator(".pull .descending .message.assistant"),
  ).toContainText("Píp chào An!");
  await expect(page.locator(".pip-layer")).toHaveAttribute("data-pose", "pull");
  await expect
    .poll(() =>
      page
        .locator(".pip-stage")
        .evaluate(
          (el) =>
            parseFloat(getComputedStyle(el).getPropertyValue("--cut")) || 0,
        ),
    )
    .toBeGreaterThan(40);
  await expect(page.getByText("Píp chào An!", { exact: true })).toBeVisible({
    timeout: 8000,
  });
  await expect(
    page.locator(".message.assistant .message-meta strong"),
  ).toHaveText("Píp");
  await expect(page.locator(".pip-stage")).not.toHaveClass(/pull/);
  await page.getByRole("textbox", { name: "Tin nhắn" }).fill("Tiếp tục");
  await page.getByRole("button", { name: "Gửi tin nhắn" }).click();
  await expect.poll(() => chatCalls).toBe(2);
  await expect(page.locator(".pip-stage")).not.toHaveClass(/pull/);
  name = "Trần Thị Nhung";
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Mọi ý tưởng bắt đầu từ đây." }),
  ).toBeVisible();
  await expect(page.locator(".pip-layer #hi text")).toHaveText("Hello Nhung!");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.getByRole("textbox", { name: "Tin nhắn" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("reduced motion is the default preference, and the effects button can start and stop the real canvas trail", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toggle = page.locator(".effects-switch");
  await expect(
    page.getByRole("button", { name: /Đăng nhập · Tạo không gian/ }),
  ).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  const paint = () =>
    page.locator("canvas.comet").evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const image = canvas.getContext("2d")!.getImageData(0, 0, width, height);
      let painted = 0;
      for (let i = 3; i < image.data.length; i += 4)
        if (image.data[i]) painted++;
      return painted;
    });
  await page.mouse.move(324, 200);
  await page.mouse.move(516, 245, { steps: 7 });
  expect(await paint()).toBe(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(332, 254);
  await page.mouse.move(547, 320, { steps: 10 });
  await expect.poll(paint).toBeGreaterThan(30);
  await page.mouse.click(488, 311);
  await expect.poll(paint).toBeGreaterThan(100);
  await expect(page.locator(".pip-layer")).toHaveAttribute("data-pose", "wave");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect.poll(paint).toBe(0);
  expect(errors).toEqual([]);
});
