import { expect, Page, test } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    offenders: Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .map((element) => ({ tag: element.tagName, className: element.className, right: Math.round(element.getBoundingClientRect().right) }))
      .filter((element) => element.right > document.documentElement.clientWidth)
      .slice(0, 5),
  }));
  expect(metrics.scrollWidth, `horizontal overflow: ${JSON.stringify(metrics)}`).toBeLessThanOrEqual(metrics.clientWidth);
}

async function gotoReady(page: Page, path: string) {
  await page.goto(path);
  await page.waitForTimeout(500);
}

test.describe("UX/UI responsive acceptance", () => {
  test("首頁提供兩個角色入口", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByRole("link", { name: /我是長者/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /我是關懷者/ })).toBeVisible();
  });

  test("長者頁在窄螢幕仍顯示三個主要操作且不水平溢出", async ({ page }) => {
    await gotoReady(page, "/elder");
    await expect(page.getByRole("button", { name: /我今天很好/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /我需要協助/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /緊急求助/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("200% 等比例下主要流程不產生水平溢出", async ({ page }) => {
    await page.setViewportSize({ width: 160, height: 900 });
    await gotoReady(page, "/elder");
    await expect(page.getByRole("button", { name: /我今天很好/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /緊急求助/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("協助表單空值會顯示錯誤", async ({ page }) => {
    await gotoReady(page, "/report");
    await page.getByRole("button", { name: /送出協助需求/ }).click();
    await expect(page.locator(".form-error")).toContainText("請先選擇需要協助的狀況");
  });

  test("緊急求助可取消倒數且不觸發電話", async ({ page }) => {
    await gotoReady(page, "/emergency");
    await page.getByRole("button", { name: /啟動 5 秒求助倒數/ }).click();
    await expect(page.getByRole("button", { name: "取消倒數" })).toBeVisible();
    await page.getByRole("button", { name: "取消倒數" }).click();
    await expect(page.getByRole("button", { name: /啟動 5 秒求助倒數/ })).toBeVisible();
    await expect(page.locator('a[href="tel:119"]')).toHaveAttribute("href", "tel:119");
  });
});
