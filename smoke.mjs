import next from "next";
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import assert from "node:assert/strict";
const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [375, 820, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const check = async () =>
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    await page.goto("http://127.0.0.1:" + server.address().port, {
      waitUntil: "networkidle",
    });
    await check();
    await page.getByText("EN", { exact: true }).click();
    await page.locator("html[lang=en]").waitFor();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("html[lang=en]").waitFor();
    await page.locator(".cards a").nth(1).click();
    await page.getByText(/Price discrepancy · Astra/).waitFor();
    await page.keyboard.press("Escape");
    await page.getByText("All-sector", { exact: true }).first().click();
    await page.locator(".rank").first().getByText("TSM").waitFor();
    await page.locator("nav button").nth(1).click();
    await page.locator("input[type=search]").fill("CUDA");
    assert.equal(await page.locator("a.row").count(), 1);
    await page.locator("a.row").click();
    await page.locator("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("nav button").last().click();
    await check();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
  server.close();
  await app.close();
}
