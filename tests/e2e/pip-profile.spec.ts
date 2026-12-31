import "dotenv/config";
import { test, expect } from "@playwright/test";
import { db } from "../../src/lib/db";

const origin = "http://localhost:3000";
const password = "Pip-test-only-2026!";
const email = () => `pip-${crypto.randomUUID()}@example.com`;

test.beforeEach(async ({ page }) => {
  await page.route("**/api/models", (route) =>
    route.fulfill({
      json: [{ id: "gpt-6.1-sol", default: true, access: "unverified" }],
    }),
  );
  await page.route("**/api/models/validate", (route) =>
    route.fulfill({
      json: { id: "gpt-6.1-sol", access: "verified", wireApi: "responses" },
    }),
  );
  await page.addInitScript(() => {
    // Capture the exact utterance. Headless browsers have no installed voices.
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => [{ localService: true, lang: "en-US" }],
        cancel: () => {},
        speak: (utterance: SpeechSynthesisUtterance) => {
          document.body.dataset.spoken = utterance.text;
          document.body.dataset.lang = utterance.lang;
        },
      },
    });
    if (!window.SpeechSynthesisUtterance) {
      Object.defineProperty(window, "SpeechSynthesisUtterance", {
        value: class {
          constructor(public text: string) {}
        },
      });
    }
  });
  const registration = await page.request.post("/api/auth/register", {
    headers: { origin },
    data: { name: "ng an", email: email(), password },
  });
  expect(registration.status()).toBe(200);
});
test.afterEach(async ({ page }) => {
  await page.request.delete("/api/me", { headers: { origin } });
});
test("Píp greets the current profile, follows renames and forgets signed-out names", async ({
  page,
}) => {
  await page.goto("/");
  const robot = page.locator(".pip-slot");
  const hello = async (name: string) => {
    const text = `Hello ${name}!`;
    await expect(
      page.getByRole("button", { name: "Chào Píp: " + text, exact: true }),
    ).toBeVisible();
    await expect(page.locator("#hi text")).toHaveText(text);
    await robot.click();
    await expect(page.locator("body")).toHaveAttribute("data-spoken", text);
    await expect(page.locator("body")).toHaveAttribute("data-lang", "vi-VN");
  };
  await hello("An");
  await page.getByRole("button", { name: "Tài khoản", exact: true }).click();
  await expect(page.getByLabel("Tên hiển thị")).toHaveValue("ng an");
  await expect(page.locator("textarea[name=systemPrompt]")).not.toHaveValue(
    /Bạn là chatPan/,
  );
  await page.getByLabel("Tên hiển thị").fill("Nguyễn Thị Nhung");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(page.getByText("Píp sẽ gọi bạn là Nhung.")).toBeVisible();
  await page.getByRole("button", { name: "Đóng cài đặt" }).click();
  await page.setViewportSize({ width: 360, height: 800 });
  await hello("Nhung");
  await expect(page.locator("#hi")).toHaveAttribute("opacity", "1");
  const bubble = await page.locator("#hi").boundingBox();
  expect(bubble!.width).toBeGreaterThan(90);
  expect(bubble!.x + bubble!.width).toBeLessThan(360);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "Tài khoản", exact: true }).click();
  const user = await (await page.request.get("/api/me")).json();
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /Mọi ý tưởng/ }),
  ).toBeVisible();
  await expect(page.locator("#hi text")).toHaveText("Hello!");
  await db.user.delete({ where: { id: user.id } });
  const registration = await page.request.post("/api/auth/register", {
    headers: { origin },
    data: { name: "Lê Ánh", email: email(), password },
  });
  expect(registration.status()).toBe(200);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await hello("Ánh");
  await expect(page.locator(".app")).not.toContainText("Nhung");
});
