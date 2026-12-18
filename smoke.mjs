import next from "next";
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { stocks } from "./app/data.ts";
import { fallback } from "./app/market.ts";

const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [320, 375, 820, 1440]) {
    const mobile = width < 768;
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: mobile,
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const check = async () => {
      const overflow = await page.evaluate(() =>
        [
          document.documentElement,
          ...document.querySelectorAll(
            "article,dialog[open],.filters,.row,.rank,.cards,.panel,.metrics",
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => [
            el.tagName,
            el.className,
            el.scrollWidth,
            el.clientWidth,
          ]),
      );
      assert.deepEqual(
        overflow,
        [],
        "Overflow at " + width + " " + JSON.stringify(overflow),
      );
      assert.deepEqual(errors, []);
    };
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.goto(origin, { waitUntil: "networkidle" });
    await page.locator("html[lang=nb]").waitFor();
    assert.equal(await page.locator(".cards .spark").count(), 7);
    assert.equal(await page.locator("a.row .spark").count(), 20);
    await check();
    await button("EN").click();
    await page.locator("html[lang=en]").waitFor();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("html[lang=en]").waitFor();
    await check();
    await page.locator(".cards a").nth(1).click();
    await page.getByText(/Price discrepancy · Astra/).waitFor();
    const chart = page.locator(".canvas");
    await chart.waitFor();
    for (const range of ["3M", "6M", "YTD", "1Y", "1M"]) {
      await button(range).click();
      await chart.locator("svg").waitFor();
      await page.locator(".chartHead .change").waitFor();
    }
    await page.locator(".chartFoot input").check();
    await page.locator(".reference").waitFor();
    if (mobile) await chart.tap();
    else await chart.hover();
    await page
      .locator(".tooltip")
      .getByText(/Volume/)
      .waitFor();
    await check();
    await page.keyboard.press("Escape");
    await button("All-sector").click();
    await page.locator(".rank").first().getByText("TSM").waitFor();
    await page.locator("nav button").nth(1).click();
    for (const [filter, count] of [
      ["Consensus", 7],
      ["Gemini", 15],
      ["Astra", 12],
      ["All", 20],
    ]) {
      await button(filter).click();
      assert.equal(await page.locator("a.row").count(), count);
    }
    await page.getByLabel("Sector", { exact: true }).selectOption("0");
    assert.equal(await page.locator("a.row").count(), 9);
    await button("Reset filters").click();
    await page.getByLabel("Sort", { exact: true }).selectOption("4");
    await button("More filters").click();
    await check();
    await page.locator("input[type=search]").fill("CUDA");
    assert.equal(await page.locator("a.row").count(), 1);
    await page.locator("a.row").click();
    await page.locator("dialog[open]").waitFor();
    await chart.waitFor();
    await check();
    await page.keyboard.press("Escape");
    await page.locator("nav button").last().click();
    await check();
    await button("NO").click();
    await page.locator("html[lang=nb]").waitFor();
    await check();

    // Replay an outage through the same refresh and detail controls.
    await page.route("**/api/quotes", (route) =>
      route.fulfill({ json: { quotes: stocks.map(fallback) } }),
    );
    await page.route("**/api/history/**", (route) =>
      route.fulfill({ json: { provider: "baseline", bars: [] } }),
    );
    await page.locator("nav button").first().click();
    await page.locator(".feed button").click();
    await page.locator(".status.stale").waitFor();
    assert.equal(await page.locator(".cards .spark").count(), 0);
    await check();
    await page.locator(".cards a").first().click();
    await page.locator(".unavailable").waitFor();
    await check();
    await page.close();
    console.log(width, "passed, no console errors or overflow");
  }
} finally {
  await browser.close();
  server.close();
  await app.close();
}
