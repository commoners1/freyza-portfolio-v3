import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CASES = [
  "/work/donation-ecosystem",
  "/work/notch-erp",
  "/work/salesforce-middleware",
  "/work/arthorithm",
  "/work/rumah-jajan-rara",
  "/work/notch-web-landing",
  "/work/freyku-ai",
  "/work/parliament-hr",
  "/work/indohajj",
  "/work/suds-and-sparkle",
  "/work/john-law-firm",
];
const LAB = ["/lab", "/lab/order-within-chaos", "/lab/cipher", "/lab/harmonics"];
const ARTICLES = [
  "/thoughts/encoding-encryption-hashing",
  "/thoughts/what-production-taught-me-about-failure",
  "/thoughts/why-developers-overengineer",
  "/thoughts/what-learning-music-teaches-me-about-software",
  "/thoughts/debugging-like-a-detective",
];
const ROUTES = ["/", "/work", "/journey", "/thoughts", "/contact", ...CASES, ...LAB, ...ARTICLES];
const CHAPTERS = [
  "Complex problems. Meaningful solutions.",
  "Seven years on the road, so far.",
  "Nothing is isolated. Everything connects.",
  "So… what brings you here?",
];

test("home names the owner and role, and leads to the work and a case study", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Freyza");
  await expect(page.locator("body > footer")).toContainText("© 2026 Freyza Kusuma");
  await expect(page).toHaveTitle("Freyza Kusuma — Software Engineer / Curious Mind");
  // A first visit: the hero waits for the opening loader, which waits for the page to load.
  await expect(page.locator("html")).not.toHaveClass(/is-opening/, { timeout: 15_000 });
  await expect(page.getByText("Software Engineer / Curious Mind")).toBeVisible();
  // After the letters are split for the intro, screen readers still hear the whole name.
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Freyza Kusuma, software engineer and curious mind");
  // The thread weaves through the name: a decorative copy above it, masked down to a few letters.
  const front = page.locator("[data-thread-front]");
  await expect(front).toHaveAttribute("aria-hidden", "true");
  await expect.poll(() => front.evaluate((el) => (el.style.maskImage.match(/rgb\(0, 0, 0\)|#000/g) ?? []).length)).toBe(6);
  // Where I've built: the case studies' client, then every employer, from content/.
  await expect(page.getByRole("list", { name: "Where I've built" }).getByRole("listitem")).toHaveText([
    "UNICEF Indonesia",
    "K-LABS",
    "NOTCH",
    "CNSG, Vanuatu",
    "Akses Prima",
    "IFCA",
  ]);
  await page.getByRole("link", { name: /see the work/i }).click();
  await expect(page).toHaveURL(/#work$/);
  await page.getByRole("link", { name: /reengineering a donation ecosystem/i }).click();
  await expect(page).toHaveURL(/\/work\/donation-ecosystem$/);
  await expect(page.getByRole("heading", { level: 1, name: "Reengineering a Donation Ecosystem" })).toBeVisible();
});

test("home tells the story in four chapters", async ({ page }) => {
  await page.goto("/");
  for (const name of CHAPTERS) await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
  await expect(page.getByText("Computer Network Services Group").first()).toBeAttached();
});

test("each case study has its sections and links to the next", async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of CASES) {
    await page.goto(path);
    // Indohajj has no confirmed hard parts, so it leaves that section out rather than invent one.
    const sections = ["How it fits together", "The problem", "What was built", "The hard parts", "My part", "What you can check"].filter(
      (name) => !(path.endsWith("/indohajj") && name === "The hard parts"),
    );
    for (const name of sections) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.getByRole("navigation", { name: "Next case study" }).getByRole("link")).toHaveAttribute("href", /\/work\//);
  }
  expect((await page.goto("/work/not-a-case"))?.status()).toBe(404);
});

test("journey shows every CV role with dates, education and the personal section", async ({ page }) => {
  await page.goto("/journey");
  const roles = page.getByRole("list", { name: "Roles, oldest first" });
  await roles.scrollIntoViewIfNeeded();
  for (const role of ["Software Consultant", "Full-Stack Developer", "Senior IT Developer", "Web Developer (Team Lead)", "Senior Project Web Developer", "Full-Stack Engineer"]) {
    await expect(roles.getByRole("heading", { level: 3, name: role })).toBeVisible();
  }
  await expect(roles).toContainText("Nov 2019");
  await expect(page.getByRole("heading", { level: 3, name: "Bachelor of Computer Science" })).toBeAttached();
  await expect(page.getByRole("heading", { level: 2, name: "The rest of the map." })).toBeAttached();
  await expect(page.locator("body")).not.toContainText(/GPA|being written/);
});

test("architecture explorer selects nodes by keyboard and tells the system as text", async ({ page }) => {
  await page.goto("/work/salesforce-middleware");
  const queue = page.getByRole("button", { name: /^Queue/ });
  await queue.focus();
  await page.keyboard.press("Enter");
  await expect(queue).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 3, name: "Queue" })).toBeVisible();
  await expect(page.getByText(/moments later/).first()).toBeVisible();
  await page.getByText("The whole system as text").click();
  await expect(page.getByText("Queue → Salesforce: syncs, with retries")).toBeVisible();
});

test("order within chaos: slider, assemble and reset", async ({ page }) => {
  await page.goto("/lab/order-within-chaos");
  const slider = page.getByRole("slider", { name: /coherence/i });
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveValue("100");
  await expect(page.getByText("The pattern was there all along.")).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(slider).toHaveValue("12");
  await page.getByRole("button", { name: "Assemble" }).click();
  await expect(slider).toHaveValue("100", { timeout: 5000 });
});

test("order within chaos under reduced motion jumps straight to the end state", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/order-within-chaos");
  await page.getByRole("button", { name: "Assemble" }).click();
  await expect(page.getByRole("slider", { name: /coherence/i })).toHaveValue("100", { timeout: 200 });
});

test("cipher: wrong, hint, right, reveal, reset; nothing leaves the page", async ({ page }) => {
  const requests: { method: string; url: string; body: string }[] = [];
  await page.goto("/lab/cipher");
  page.on("request", (r) => requests.push({ method: r.method(), url: r.url(), body: r.postData() ?? "" }));
  const answer = page.getByLabel("Your answer");
  await answer.fill("guess");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Not quite. Look again, or take the hint.")).toBeVisible();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("There are 26 letters in the English alphabet.")).toBeVisible();
  await answer.fill("  Pattern ");
  await answer.press("Enter");
  await page.getByRole("button", { name: /Next cipher/ }).click();
  await expect(answer).toBeFocused();
  await answer.fill("curiosity");
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: /Reveal/ }).click();
  await expect(page.getByText(/Observe what others overlook/)).toBeFocused();
  // Only link prefetches (GET) may happen; no answer is ever sent.
  expect(requests.filter((r) => r.method !== "GET")).toEqual([]);
  expect(requests.filter((r) => /guess|pattern|curiosity/i.test(r.url + r.body))).toEqual([]);
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("16 · 1 · 20 · 20 · 5 · 18 · 14").first()).toBeVisible();
});

test("harmonic curves: ratio, phase, reset; audio only on request, then stops", async ({ page }) => {
  // Count AudioContexts the page creates, so we can prove nothing autoplays.
  await page.addInitScript(() => {
    const Real = window.AudioContext;
    (window as unknown as { __audio: AudioContext[] }).__audio = [];
    window.AudioContext = class extends Real {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args);
        (window as unknown as { __audio: AudioContext[] }).__audio.push(this);
      }
    };
  });
  await page.goto("/lab/harmonics");
  const audio = () => page.evaluate(() => (window as unknown as { __audio: AudioContext[] }).__audio.map((c) => c.state));
  expect(await audio()).toEqual([]);

  const curve = page.getByRole("img", { name: /Lissajous curve, ratio 3 to 2, phase 90 degrees/ });
  await expect(curve).toBeVisible();
  await page.locator("label").filter({ hasText: "5:4" }).click();
  await expect(page.getByText("Major third.", { exact: true })).toBeVisible();
  const phase = page.getByRole("slider", { name: "Phase" });
  await phase.focus();
  await page.keyboard.press("Home");
  await expect(page.getByRole("img", { name: /ratio 5 to 4, phase 0 degrees/ })).toBeVisible();

  await page.getByRole("button", { name: "Play the major third" }).click();
  await expect.poll(audio).toEqual(["running"]);
  await page.getByRole("button", { name: "Mute" }).click();
  await page.getByRole("button", { name: "Stop sound" }).click();
  await expect.poll(audio).toEqual(["closed"]);

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(curve).toBeVisible();
});

test("constellation responds to keyboard and touch", async ({ page, isMobile }) => {
  await page.goto("/#curiosity");
  const button = (name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true });
  if (isMobile) {
    // Phones show one pill with arrows; it always slides forward, Purpose wraps on to Engineering.
    const next = button("Next interest");
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 3, name: "Deduction", exact: true })).toBeVisible();
    await button("Previous interest").click();
    await button("Previous interest").click();
    await expect(page.getByRole("heading", { level: 3, name: "Purpose", exact: true })).toBeVisible();
    await next.click();
    await expect(page.getByRole("heading", { level: 3, name: "Engineering", exact: true })).toBeVisible();
    await expect(page.locator("[data-track]")).toHaveAttribute("style", /translateX\(0%\)/);
    return;
  }
  const music = button("Music");
  await music.focus();
  await page.keyboard.press("Enter");
  await expect(music).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 3, name: "Music" })).toBeVisible();
  await button("Purpose").click();
  await expect(page.getByRole("heading", { level: 3, name: "Purpose", exact: true })).toBeVisible();
});

test("a shared #anchor link still lands on its section once the road has pinned", async ({ page }) => {
  for (const id of ["work", "curiosity", "contact"]) {
    await page.goto(`/#${id}`);
    // Wait for the road (set up when the browser is idle; pinned from md), then let the page settle.
    await page.waitForFunction(() => document.querySelector(".road-world.is-pinned"), null, { timeout: 15_000 });
    await page.waitForTimeout(400);
    const top = await page.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top, id);
    expect(Math.abs(top), id).toBeLessThan(200);
  }
});

test("constellation tours the topics on its own, and stops once one is picked", async ({ page, isMobile }) => {
  await page.goto("/#curiosity");
  const h = page.getByRole("heading", { level: 3, name: "Deduction", exact: true });
  // The road above pins itself once the page is idle and grows, pushing the map
  // down; the tour (rightly) waits while it is off screen, so bring it into view.
  await page.getByRole("button", { name: /pause the tour/i }).filter({ visible: true }).scrollIntoViewIfNeeded();
  // Keep the pointer off the map so hovering does not hold the tour.
  await page.mouse.move(0, 0);
  await expect(h).toBeVisible({ timeout: 10_000 });
  // Phones pick with the arrows, desktops with a topic button.
  await page.getByRole("button", { name: isMobile ? "Previous interest" : "Purpose", exact: true }).filter({ visible: true }).click();
  const shown = page.locator("[aria-live] h3").filter({ visible: true });
  const picked = await shown.textContent();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(5_000);
  await expect(shown).toHaveText(picked!);
  if (!isMobile) expect(picked).toBe("Purpose");
});

for (const route of ["/", "/contact"]) {
  test(`${route} offers LinkedIn, email and GitHub, and so does the footer`, async ({ page }) => {
  await page.goto(route);
  const main = page.locator("main");
  await expect(main.getByRole("link", { name: /message me on linkedin/i }).last()).toHaveAttribute("href", /linkedin\.com/);
  await expect(main.getByRole("link", { name: "ordinaryadventurer75@gmail.com" })).toHaveAttribute("href", "mailto:ordinaryadventurer75@gmail.com");
  await expect(main.getByRole("link", { name: /^GitHub/ })).toHaveAttribute("href", "https://github.com/commoners1");
  await expect(main.getByRole("link", { name: /earlier account/ })).toHaveAttribute("href", "https://github.com/08freyza");
  const footer = page.locator("body > footer");
  await expect(footer.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:ordinaryadventurer75@gmail.com");
  await expect(footer.getByRole("link", { name: /^GitHub/ })).toHaveAttribute("href", "https://github.com/commoners1");
});
}

test("contact stickers hand over an opener and LinkedIn", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Talk tech" }).click();
  await expect(page.getByText(/how you'd approach \[problem\]/)).toBeVisible();
  await expect(page.getByRole("link", { name: /message me on linkedin/i }).first()).toHaveAttribute("href", /linkedin\.com/);
});

test("everything is readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("[data-thread-hero]")).toBeVisible();
  for (const name of CHAPTERS) {
    const heading = page.getByRole("heading", { level: 2, name });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
  }
  await expect(page.getByRole("heading", { level: 3, name: "Engineering", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: /career road/i })).toHaveAttribute("tabindex", "0");
  await context.close();
});

test("with motion: intro plays, the thread draws and the road pins", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator('[data-intro="card"]')).toBeVisible();
  // DrawSVG drives the thread through stroke-dasharray once the intro starts.
  await expect(page.locator("svg.thread path").nth(1)).toHaveAttribute("style", /stroke-dasharray/);
  const world = page.locator(".road-world").first();
  await expect(world).toHaveClass(/is-pinned/);
  await page.locator("#journey").scrollIntoViewIfNeeded();
  // Scroll by script: mobile WebKit has no mouse wheel.
  await page.evaluate(() => window.scrollBy(0, 1200));
  await expect(page.locator(".road-track").first()).toHaveAttribute("style", /translate/);
});

test("phones: nothing pinned or sticky touches the bottom edge, so iOS Safari never tints its toolbar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.waitForFunction(() => document.querySelector(".road-world.is-pinned"), null, { timeout: 15_000 });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 300) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
    const atEdge = await page.evaluate(() => {
      const x = innerWidth / 2;
      const edge = innerHeight - 4;
      return [...document.querySelectorAll("body *")]
        .filter((el) => {
          const cs = getComputedStyle(el);
          if ((cs.position !== "fixed" && cs.position !== "sticky") || cs.display === "none" || cs.visibility === "hidden") return false;
          const r = el.getBoundingClientRect();
          return r.left <= x && r.right >= x && r.top <= edge && r.bottom >= edge;
        })
        .map((el) => el.className.toString());
    });
    expect(atEdge, `at ${y}px`).toEqual([]);
  }
});

test("reduced motion: no loops, nothing hidden, nothing pinned", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-intro="card"]')).toBeVisible();
  const animated = await page.evaluate(
    () => [...document.querySelectorAll("svg *")].filter((el) => getComputedStyle(el).animationName !== "none").length,
  );
  expect(animated).toBe(0);
  await expect(page.locator(".road-world").first()).not.toHaveClass(/is-pinned/);
  await expect(page.getByRole("region", { name: /career road/i })).toHaveAttribute("tabindex", "0");
});

test("every page alternates black and white sections, black first, footer included", async ({ page }) => {
  // Visits every route in one test: give it room on a busy machine.
  test.setTimeout(90_000);
  const black = "rgb(15, 15, 15)";
  for (const route of ROUTES) {
    await page.goto(route);
    const tones = await page.evaluate(() =>
      [...document.querySelectorAll("main [data-theme], body > footer")]
        .filter((el) => !el.parentElement?.closest("[data-theme]"))
        .map((el) => getComputedStyle(el).backgroundColor),
    );
    // A page that opens with its intro sits on the black page itself.
    if (tones[0] !== black) tones.unshift(black);
    expect(tones.length, route).toBeGreaterThan(2);
    tones.forEach((t, i) => expect(t, `${route} band ${i}`).toBe(i % 2 === 0 ? black : "rgb(255, 255, 255)"));
  }
  await page.goto("/");
  // Every home section after the first draws a wave over the one above it.
  await expect(page.locator(".wave-edge")).toHaveCount(5);
});
test("the corner character changes mood by chapter and ducks while scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => sessionStorage.setItem("opened", "1"));
  await page.goto("/");
  const buddy = page.locator(".buddy");
  await expect(buddy).toHaveAttribute("data-buddy", "Intro");
  await expect(buddy).toHaveAttribute("aria-hidden", "true");
  await page.locator("#curiosity").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(buddy).toHaveAttribute("data-buddy", "Curiosity", { timeout: 10_000 });
  // Keep scrolling until it ducks (a slow machine cannot miss it), then stop and watch it pop back up.
  await page.evaluate(() => {
    (window as unknown as { scroller: number }).scroller = window.setInterval(() => window.scrollBy(0, 12), 60);
  });
  await expect(buddy).toHaveClass(/is-ducking/, { timeout: 10_000 });
  await page.evaluate(() => window.clearInterval((window as unknown as { scroller: number }).scroller));
  await expect(buddy).not.toHaveClass(/is-ducking/, { timeout: 10_000 });
});

test("the corner character is on every page, in the page's mood", async ({ page }) => {
  for (const [route, mood] of [
    ["/work", "Work"],
    ["/journey", "Journey"],
    ["/lab/cipher", "Curiosity"],
    ["/contact", "Contact"],
  ] as const) {
    await page.goto(route);
    await expect(page.locator(".buddy"), route).toHaveAttribute("data-buddy", mood);
    await expect(page.locator(".buddy"), route).toBeVisible();
  }
  await page.goto("/no-such-page");
  await expect(page.locator(".buddy")).toHaveAttribute("data-buddy", "Lost");
});
test("skip link moves focus to main content", async ({ page, browserName }) => {
  await page.goto("/");
  // Safari only tabs to links with "Press Tab to highlight each item" on; Option+Tab always does.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("mobile menu opens, closes on Escape and returns focus", async ({ page, isMobile }) => {
  test.skip(!isMobile, "menu button only exists on small screens");
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile" });
  await expect(mobileNav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

test("mobile menu closes when the name in the header or the page is tapped", async ({ page, isMobile }) => {
  test.skip(!isMobile, "menu button only exists on small screens");
  const mobileNav = page.getByRole("navigation", { name: "Mobile" });
  const home = page.getByRole("link", { name: /, home$/ });
  // To another page: the name goes home and the menu is gone.
  await page.goto("/work");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(mobileNav).toBeVisible();
  await home.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(mobileNav).toBeHidden();
  // Already home: the same tap still closes it.
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(mobileNav).toBeVisible();
  await home.click();
  await expect(mobileNav).toBeHidden();
  // A tap outside it (the empty middle of the header; the open panel covers the page below) closes it too.
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(mobileNav).toBeVisible();
  const bar = (await page.locator("body > header").boundingBox())!;
  await page.mouse.click(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await expect(mobileNav).toBeHidden();
});

test("unknown route shows a helpful 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
});

// Pages mix black and white sections, so one pass checks both tones.
for (const route of ROUTES) {
  test(`no axe violations on ${route}`, async ({ page }) => {
    // Final states, no mid-animation frames.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    // Visits every route in one test; under a full parallel run that can outlast the default 30s.
    test.slow();
    await page.setViewportSize({ width, height: 900 });
    for (const route of ROUTES) {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });
}

test("production lists the published articles, with dates, in the sitemap", async ({ page, request }) => {
  await page.goto("/thoughts");
  const list = page.getByRole("list", { name: "Articles" });
  await expect(list.getByRole("listitem")).toHaveCount(ARTICLES.length);
  await expect(page.getByText("Draft · not published")).toHaveCount(0);
  await expect(list.getByText(/\d+ min read/).first()).toBeVisible();
  await page.goto(ARTICLES[0]);
  await expect(page.getByText("Waiting for review")).toHaveCount(0);
  await expect(page.locator('meta[name="author"]')).toHaveAttribute("content", "Freyza Kusuma");
  await expect(page.locator('meta[property="article:author"]')).toHaveAttribute("content", "Freyza Kusuma");
  const post = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
  expect(post.author).toMatchObject({ name: "Freyza Kusuma", alternateName: "Freyza Fachrurrozi Kusuma" });
  expect((await page.goto("/thoughts/not-a-post"))?.status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/work/notch-erp");
  for (const a of ARTICLES) expect(sitemap).toContain(a);
});

test("pages carry canonical, social card and structured data", async ({ page, request }) => {
  // Visits every route in one test: give it room on a busy machine.
  test.setTimeout(90_000);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("Sitemap:");
  for (const route of ROUTES) {
    await page.goto(route);
    await expect(page.locator('link[rel="canonical"]'), route).toHaveAttribute("href", new RegExp(`${route === "/" ? "" : route}$`));
    await expect(page.locator('meta[name="description"]'), route).toHaveAttribute("content", /.{40,}/);
    await expect(page.locator('meta[name="robots"]'), route).toHaveCount(0);
  }
  await page.goto("/work/notch-erp");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  const img = await request.get(new URL(og!).pathname);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/png");
  await page.goto("/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld).toMatchObject({ "@type": "Person", name: "Freyza Kusuma", alternateName: "Freyza Fachrurrozi Kusuma", sameAs: [expect.stringContaining("linkedin.com"), "https://github.com/commoners1", "https://github.com/08freyza"] });
});

test("every route loads without console errors, CSP violations or failed requests, and sends security headers", async ({ page, browserName }) => {
  // Visits every route in one test: give it room on a busy machine.
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`${page.url()} console: ${m.text()}`);
  });
  page.on("pageerror", (e) => {
    // WebKit reports a same-origin route prefetch (?_rsc=) cancelled by the next navigation as an
    // "access control" error; it is the same cancellation as below, not a real failure.
    if (browserName === "webkit" && /\?_rsc=\S+ due to access control checks\.$/.test(e.message)) return;
    problems.push(`${page.url()} pageerror: ${e.message}`);
  });
  page.on("requestfailed", (r) => {
    // Prefetches cancelled by the next navigation are not failures
    // (Chromium says ERR_ABORTED, WebKit "cancelled", Firefox NS_BINDING_ABORTED.)
    if (!/ERR_ABORTED|cancelled|NS_BINDING_ABORTED/.test(r.failure()?.errorText ?? "")) problems.push(`${r.url()} failed: ${r.failure()?.errorText}`);
  });
  for (const route of ROUTES) {
    const res = await page.goto(route);
    const h = res!.headers();
    expect(h["content-security-policy"], route).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"], route).toBe("nosniff");
    expect(h["referrer-policy"], route).toBe("strict-origin-when-cross-origin");
    await page.waitForLoadState("networkidle");
  }
  expect(problems).toEqual([]);
});

test("the opening loader plays once per visit and lifts on its own", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Look from the first response, not the load event: when script is slow (a busy machine) the loader
  // rightly steps aside as soon as it arrives, so it is only on screen until then.
  await page.goto("/journey", { waitUntil: "commit" });
  const opener = page.locator(".opener");
  await expect(opener).toBeVisible();
  await expect(opener).toBeHidden({ timeout: 6000 });
  await page.reload();
  await expect(opener).toBeHidden();
});

test("on a slow connection there is no loader and the hero is there at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", { configurable: true, value: { effectiveType: "3g", saveData: false } }),
  );
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/is-lite/);
  await expect(page.locator(".opener")).toBeHidden();
  await expect(page.getByText("Software Engineer / Curious Mind")).toBeVisible({ timeout: 1000 });
  // The entrance is skipped once script arrives, so the name is never split into letters.
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-thread-hero] *")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Freyza Kusuma, software engineer and curious mind");
});

test("no opening loader under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".opener")).toBeHidden();
  await expect(page.locator('[data-intro="card"]')).toBeVisible();
});

test("internal links draw the curtain, name the destination and lift it on the new page", async ({ page, isMobile }) => {
  test.skip(isMobile, "the header links are desktop-only; the mobile menu uses the same links");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => sessionStorage.setItem("opened", "1"));
  await page.goto("/journey");
  const curtain = page.locator(".curtain");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /Work/ }).click();
  await expect(curtain).not.toHaveAttribute("data-phase", "idle");
  await expect(curtain).toContainText("Work");
  await page.waitForURL("**/work");
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Complex problems");
  // Back navigates straight away.
  await page.goBack();
  await expect(page).toHaveURL(/\/journey$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
});


test("illustration loops pause off-screen and run again on screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => sessionStorage.setItem("opened", "1"));
  await page.goto("/");
  const desk = page.locator('[data-intro="card"] svg').first();
  const running = () =>
    desk.evaluate((svg) => svg.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === "running").length);
  await expect.poll(running).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(running).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(running).toBeGreaterThan(0);
});

test("after client navigations the footer still contrasts with the last section", async ({ page, isMobile }) => {
  test.skip(isMobile, "the header links are desktop-only");
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => sessionStorage.setItem("opened", "1"));
  const check = async () => {
    const [footer, above] = await page.evaluate(() => {
      // Earlier pages stay in <main>, hidden; only the visible bands count.
      const bands = [...document.querySelectorAll("main [data-theme]")].filter(
        (el) => !el.parentElement?.closest("[data-theme]") && (el as HTMLElement).offsetParent !== null,
      );
      const bg = (el: Element | undefined) => (el ? getComputedStyle(el).backgroundColor : "rgb(15, 15, 15)");
      return [bg(document.querySelector("body > footer")!), bg(bands.at(-1))];
    });
    expect(footer, page.url()).not.toBe(above);
  };
  await page.goto("/");
  await check();
  const main = page.getByRole("navigation", { name: "Main" });
  for (const name of [/Work/, /Journey/, /Thoughts/, /Lab/, /Contact/, /Work/, /Journey/]) {
    await main.getByRole("link", { name }).click();
    await expect(page.locator(".curtain")).toHaveAttribute("data-phase", "idle", { timeout: 10_000 });
    await check();
  }
  await page.goBack();
  await expect(page).toHaveURL(/\/work$/);
  await check();
});

test("case studies read in full without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of ["/work/notch-erp", "/work/indohajj", "/work/suds-and-sparkle"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "The problem" }), path).toBeVisible();
  }
  await context.close();
});
