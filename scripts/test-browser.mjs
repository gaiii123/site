const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
import fs from "node:fs";
import assert from "node:assert/strict";
fs.mkdirSync(".qa", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  permissions: ["clipboard-read", "clipboard-write"],
  acceptDownloads: true,
});
const page = await context.newPage();
const errors = [],
  broken = [],
  checks = [],
  layouts = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) broken.push(`${r.status()} ${r.url()}`);
});
page.on("request", (r) => {
  if (r.method() !== "GET")
    errors.push(`Unexpected network submission: ${r.method()} ${r.url()}`);
});
await page.addInitScript(() => {
  window.qaMetrics = { lcp: 0, cls: 0 };
  new PerformanceObserver((list) =>
    list.getEntries().forEach((e) => (window.qaMetrics.lcp = e.startTime)),
  ).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) =>
    list.getEntries().forEach((e) => {
      if (!e.hadRecentInput) window.qaMetrics.cls += e.value;
    }),
  ).observe({ type: "layout-shift", buffered: true });
});
await page.goto(process.env.TEST_URL || "http://localhost:8080", {
  waitUntil: "networkidle",
});
await page.evaluate(() => document.fonts.ready);
const metrics = await page.evaluate(() => ({
  ...window.qaMetrics,
  resourceBytes: performance
    .getEntriesByType("resource")
    .reduce((s, r) => s + r.encodedBodySize, 0),
}));
for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(120);
  const layout = await page.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
    overflow: [
      ...document.querySelectorAll(
        "h1,h2,h3,p,button,input,select,textarea,summary",
      ),
    ]
      .filter((e) => e.getClientRects().length && e.closest("dialog") === null)
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.right > innerWidth + 1 || r.left < -1;
      })
      .map((e) => ({ tag: e.tagName, text: e.textContent.slice(0, 45) })),
  }));
  layouts.push(layout);
  assert.ok(layout.scroll <= width, `Page overflow at ${width}`);
  assert.equal(
    layout.overflow.length,
    0,
    `Content overflow at ${width}: ${JSON.stringify(layout.overflow)}`,
  );
  if ([390, 768, 1440].includes(width))
    await page.screenshot({ path: `.qa/viewport-${width}.png` });
}
checks.push("All nine requested viewport widths: no page or content overflow");
await page.setViewportSize({ width: 1440, height: 1000 });
await page.locator(".service-index details").nth(1).locator("summary").click();
assert.equal(await page.locator(".service-index details[open]").count(), 1);
await page.getByRole("link", { name: "Plan your website" }).click();
assert.equal(
  await page.locator("#service").inputValue(),
  "Website development",
);
checks.push("Service accordion and contact project-type preselection");
await page.locator("#project-form button[type=submit]").click();
assert.equal(await page.locator("[aria-invalid=true]").count(), 3);
assert.equal(
  await page.locator("#name").evaluate((e) => e === document.activeElement),
  true,
);
await page.locator("#name").fill("   ");
await page.locator("#email").fill("invalid");
await page.locator("#description").fill("   ");
await page.locator("#project-form button[type=submit]").click();
assert.equal(await page.locator("[aria-invalid=true]").count(), 3);
await page.locator("#name").fill("Alex Example");
await page.locator("#email").fill("alex@example.com");
await page.locator("#company").fill("Example Studio");
await page
  .locator("#description")
  .fill("Help our team reduce manual order entry.");
await page.locator("#project-form button[type=submit]").click();
await page.locator("#prepared").waitFor({ state: "visible" });
assert.match(
  await page.locator("#prepared textarea").inputValue(),
  /Alex Example/,
);
assert.match(
  await page.locator("#sharing").textContent(),
  /No message has been sent/,
);
assert.equal(await page.locator("#email-draft").isVisible(), false);
const downloadEvent = page.waitForEvent("download");
await page.locator("#save-brief").click();
const download = await downloadEvent;
await download.saveAs(".qa/downloaded-brief.txt");
assert.match(
  fs.readFileSync(".qa/downloaded-brief.txt", "utf8"),
  /Example Studio/,
);
await page.locator("#copy-brief").click();
assert.equal(
  (await page.evaluate(() => navigator.clipboard.readText())).replace(
    /\r\n/g,
    "\n",
  ),
  await page.locator("#prepared textarea").inputValue(),
);
await page.locator("#edit-brief").click();
assert.equal(await page.locator("#name").inputValue(), "Alex Example");
await page.locator("#project-form button[type=submit]").click();
await page.locator("#reset-brief").click();
assert.equal(await page.locator("#name").inputValue(), "");
checks.push(
  "Required/whitespace/email validation, brief generation, download, clipboard, edit and clear",
);
await page.locator("#open-concepts").click();
await page.locator("#concepts").waitFor({ state: "visible" });
await page.locator("#approve").click();
assert.equal(await page.locator("#approve").isDisabled(), true);
await page.locator("#clear-orders").click();
assert.equal(await page.locator("#approve").isEnabled(), true);
await page.getByRole("button", { name: "Increase coffee bags" }).click();
assert.equal(await page.locator("#total").textContent(), "19 items");
await page.locator("#message").selectOption("1");
assert.equal(await page.locator("#total").textContent(), "12 items");
await page.locator("[data-concept=routes]").click();
await page.locator('input[name=route][value="1"]').check();
assert.equal(await page.locator("#eta").textContent(), "ETA 9:21 am");
await page.locator("#dispatch").click();
assert.equal(await page.locator("#dispatch").isDisabled(), true);
await page.locator("#clear-route").click();
assert.equal(await page.locator("#dispatch").isEnabled(), true);
await page.waitForTimeout(900);
await page.screenshot({ path: ".qa/concepts.png" });
await page.keyboard.press("Escape");
checks.push(
  "Order quantities, sample switching, approve/reset, route choice and dispatch/reset",
);
await page.locator("#process").scrollIntoViewIfNeeded();
const start = await page.locator("#process-line").getAttribute("d");
await page.locator(".process-steps li").last().scrollIntoViewIfNeeded();
await page.waitForTimeout(250);
assert.notEqual(await page.locator("#process-line").getAttribute("d"), start);
await page.screenshot({ path: ".qa/process-end.png" });
checks.push("Scroll-driven process path changes");
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await page.locator(".menu-toggle").click();
await page.waitForTimeout(800);
await page.screenshot({ path: ".qa/mobile-menu.png" });
for (let i = 0; i < 8; i++) {
  await page.keyboard.press("Tab");
  assert.ok(
    await page.evaluate(() => !!document.activeElement.closest("#mobile-menu")),
  );
}
assert.equal(
  await page.locator("body").evaluate((e) => getComputedStyle(e).overflow),
  "hidden",
);
await page.keyboard.press("Escape");
assert.equal(
  await page
    .locator(".menu-toggle")
    .evaluate((e) => e === document.activeElement),
  true,
);
await page.locator(".menu-toggle").click();
await page.locator('#mobile-menu a[href="#services"]').click();
assert.equal(await page.locator("#mobile-menu").evaluate((e) => e.open), false);
await page.waitForTimeout(700);
assert.ok((await page.locator("#services").boundingBox()).y < 150);
checks.push(
  "Mobile menu keyboard containment, Escape, focus restoration, scroll lock and anchor navigation",
);
await page.locator("#open-privacy").click();
assert.equal(await page.locator("#privacy").evaluate((e) => e.open), true);
await page.keyboard.press("Escape");
await page.emulateMedia({ reducedMotion: "reduce" });
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(100);
assert.equal(
  await page
    .locator("html")
    .evaluate((e) => getComputedStyle(e).scrollBehavior),
  "auto",
);
assert.equal(
  await page
    .locator(".sculpture-wrap")
    .evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m42),
  0,
);
// Centering uses a fixed horizontal transform; reduced motion must never add
// vertical parallax, including after scrolling away from the hero.
await page.evaluate(() => scrollTo({ top: 300, behavior: "instant" }));
await page.waitForTimeout(100);
assert.equal(
  await page
    .locator(".sculpture-wrap")
    .evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m42),
  0,
);
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
checks.push("Reduced motion and privacy dialog");
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.setViewportSize({ width: 1440, height: 1000 });
await page.addScriptTag({
  path: process.env.AXE_PATH || require.resolve("axe-core/axe.min.js"),
});
await page.waitForTimeout(1000);
const axe = await page.evaluate(async () => {
  const r = await window.axe.run(document, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
    },
  });
  return {
    passes: r.passes.length,
    violations: r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  };
});
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await page.screenshot({ path: ".qa/full-desktop.png", fullPage: true });
await page.screenshot({ path: ".qa/hero.png" });
assert.equal(errors.length, 0, JSON.stringify(errors));
assert.equal(broken.length, 0, JSON.stringify(broken));
const result = { checks, layouts, errors, broken, axe, metrics };
assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations));
fs.writeFileSync(".qa/results.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await context.close();
await browser.close();
