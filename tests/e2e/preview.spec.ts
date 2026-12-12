import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Runs against the preview build (SHOW_DRAFTS=1): drafts would render for review, and nothing is indexed. */
const ARTICLE = "/thoughts/encoding-encryption-hashing";

test("articles are listed with their reading time", async ({ page }) => {
  await page.goto("/thoughts");
  const list = page.getByRole("list", { name: "Articles" });
  await expect(list.getByRole("listitem")).toHaveCount(5);
  await expect(list.getByText(/\d+ min read/).first()).toBeVisible();
});

test("an article renders MDX: contents, highlighted code, table, references, next link", async ({ page }) => {
  await page.goto(ARTICLE);
  await expect(page.getByRole("heading", { level: 1, name: "Encoding, Encryption and Hashing" })).toBeVisible();
  const contents = page.getByRole("navigation", { name: "Contents" });
  await contents.getByRole("link", { name: "Hashing: a fingerprint" }).click();
  await expect(page).toHaveURL(/#hashing-a-fingerprint$/);
  await expect(page.locator("pre.shiki").first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Table" })).toBeVisible();
  const refs = page.getByRole("region", { name: "References" }).or(page.locator("section[aria-labelledby=references]"));
  await expect(refs.getByRole("link").first()).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("navigation", { name: "More articles" }).getByRole("link")).toHaveAttribute("href", /\/thoughts\//);
});

test("preview is never indexable", async ({ page, request }) => {
  await page.goto(ARTICLE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect((await page.goto("/thoughts/not-a-post"))?.status()).toBe(404);
});

test("no axe violations on articles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/thoughts", ARTICLE, "/thoughts/what-learning-music-teaches-me-about-software"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${route} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  }
});

test("articles do not overflow on small screens", async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(ARTICLE);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});

test("articles load without console errors or CSP violations", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`${page.url()} ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`${page.url()} ${e.message}`));
  await page.goto("/thoughts");
  const links = await page.getByRole("list", { name: "Articles" }).getByRole("link").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  for (const href of links) {
    await page.goto(href);
    await page.waitForLoadState("networkidle");
  }
  expect(problems).toEqual([]);
});

test("articles alternate black and white sections, footer included", async ({ page }) => {
  const black = "rgb(15, 15, 15)";
  await page.goto(ARTICLE);
  const tones = await page.evaluate(() =>
    [...document.querySelectorAll("main [data-theme], body > footer")]
      .filter((el) => !el.parentElement?.closest("[data-theme]"))
      .map((el) => getComputedStyle(el).backgroundColor),
  );
  tones.unshift(black);
  tones.forEach((t, i) => expect(t, `band ${i}`).toBe(i % 2 === 0 ? black : "rgb(255, 255, 255)"));
});
