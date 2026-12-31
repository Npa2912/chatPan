import "dotenv/config";
import { test, expect } from "@playwright/test";
import { db } from "../../src/lib/db";

test("a guest thread is discarded on registration and the account keeps its preferred name", async ({
  page,
}) => {
  const email = "guest-" + crypto.randomUUID() + "@example.com";
  const password = "Guest-test-only-2026!";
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
  await page.route("**/api/guest/chat", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body: '{"delta":"Guest reply"}\n{"done":true,"success":true}\n',
    }),
  );
  try {
    await page.goto("/");
    await expect(page.locator(".guest-note")).toBeVisible();
    const input = page.getByLabel("Tin nhắn", { exact: true });
    await input.fill("Guest question");
    await input.press("Enter");
    await expect(page.locator("article.assistant")).toContainText(
      "Guest reply",
    );
    await page.getByRole("button", { name: "Tạo không gian của bạn" }).click();
    await page
      .getByRole("button", { name: "Chưa có tài khoản? Đăng ký" })
      .click();
    await page.getByLabel("Tên hiển thị", { exact: true }).fill("ng an");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
    await page.getByLabel("Xác nhận mật khẩu").fill(password);
    await page
      .getByRole("button", { name: "Tạo tài khoản", exact: true })
      .click();
    await expect(page.locator(".guest-note")).toHaveCount(0);
    await expect(page.locator("article.message")).toHaveCount(0);
    await expect(page.locator("svg.orbit")).toBeVisible();
    expect(await (await page.request.get("/api/conversations")).json()).toEqual(
      [],
    );
    const profile = page.getByRole("button", {
      name: "Tài khoản",
      exact: true,
    });
    await profile.click();
    await expect(page.getByText("Píp sẽ gọi bạn là An.")).toBeVisible();
    await page.getByLabel("Tên hiển thị").fill("Nguyễn Thị Nhung");
    await page.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(page.getByText("Píp sẽ gọi bạn là Nhung.")).toBeVisible();
    await page.reload();
    await profile.click();
    await expect(page.getByText("Píp sẽ gọi bạn là Nhung.")).toBeVisible();
    await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
    await expect(page.locator(".guest-note")).toBeVisible();
    await expect(page.locator(".app")).not.toContainText("Nhung");
  } finally {
    await db.user.deleteMany({ where: { email } });
  }
});
