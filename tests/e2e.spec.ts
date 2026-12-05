import { expect, test } from "@playwright/test";

test("home page loads cleanly with no horizontal overflow", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Clean AI traces");

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 2
  );
  expect(hasOverflow).toBe(false);
  expect(errors).toEqual([]);
});

test("pricing page renders toggle and plans cleanly", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByText("Plans that work best for your")).toBeVisible();
  await expect(page.getByRole("button", { name: /Yearly/i })).toBeVisible();
  await page.getByRole("button", { name: /Yearly/i }).click();
  await expect(page.getByText(/\/year/)).toBeVisible();
});

test("tool pages work and video watermark remover shows Coming soon", async ({ page }) => {
  await page.goto("/tools/metadata-inspector");
  await expect(page.getByRole("heading", { name: /Metadata Inspector/i })).toBeVisible();

  await page.goto("/tools/video-watermark-remover");
  await expect(page.getByText(/Coming Soon/i).first()).toBeVisible();
});

test("login and signup dark portal render cleanly", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();

  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: /Create your account/i })).toBeVisible();
});

test("admin routes return 404 when logged out", async ({ request }) => {
  const htmlRes = await request.get("/admin");
  expect(htmlRes.status()).toBe(404);

  const apiRes = await request.get("/api/admin/me");
  expect(apiRes.status()).toBe(404);
});

test("API /v1/me rejects unauthenticated calls with 401", async ({ request }) => {
  const res = await request.get("/api/v1/me");
  expect(res.status()).toBe(401);
});
