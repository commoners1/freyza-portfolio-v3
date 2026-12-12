import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { posts, type PostMeta } from "@/content/posts";
import { headingsOf, readSource, readingMinutes } from "@/lib/content/post-text";
import { draftsVisible, isPublic, validatePosts, visiblePosts } from "@/lib/content/posts";
import { isPreview, jsonLd } from "@/lib/site";

const base: PostMeta = {
  slug: "a-post",
  title: "A post",
  summary: "A summary that is comfortably longer than forty characters.",
  category: "Engineering",
  tags: [],
  status: "draft",
  references: [],
};

describe("post validation", () => {
  it("accepts the real content", () => {
    expect(validatePosts(posts)).toEqual([]);
  });

  it("rejects duplicates, bad slugs, bad dates, unknown categories and unsafe links", () => {
    const errors = validatePosts([
      base,
      { ...base },
      { ...base, slug: "Bad Slug" },
      { ...base, slug: "dated", publishedAt: "2026-13-01" },
      { ...base, slug: "undated", status: "published" },
      { ...base, slug: "cat", category: "Gossip" as PostMeta["category"] },
      { ...base, slug: "link", references: [{ label: "x", url: "http://example.com" }] },
      { ...base, slug: "order", status: "published", publishedAt: "2026-05-02", updatedAt: "2026-05-01" },
    ]).join("\n");
    for (const msg of ["duplicate slug", "kebab-case", "bad date", "published without publishedAt", "unknown category", "https", "updatedAt before"]) {
      expect(errors).toContain(msg);
    }
  });

  it("never lists drafts in production, and lists them in dev and preview", () => {
    const list: PostMeta[] = [
      { ...base, slug: "old", status: "published", publishedAt: "2026-01-01" },
      { ...base, slug: "new", status: "published", publishedAt: "2026-06-01" },
      { ...base, slug: "wip" },
      { ...base, slug: "checked", status: "verified" },
    ];
    expect(visiblePosts(list, false).map((p) => p.slug)).toEqual(["new", "old"]);
    expect(visiblePosts(list, true).map((p) => p.slug)).toEqual(["new", "old", "wip", "checked"]);
    expect(isPublic({ ...base, status: "published" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production" })).toBe(false);
    expect(draftsVisible({ NODE_ENV: "production", SHOW_DRAFTS: "1" })).toBe(true);
    expect(draftsVisible({ NODE_ENV: "development" })).toBe(true);
  });

  it("has one MDX body per post and no orphans", () => {
    const files = readdirSync(path.join(process.cwd(), "content/posts")).map((f) => f.replace(/\.mdx$/, ""));
    expect(files.sort()).toEqual(posts.map((p) => p.slug).sort());
  });

  it("cites sources for every article and starts bodies without a second h1", () => {
    for (const p of posts) {
      expect(p.references.length, p.slug).toBeGreaterThan(0);
      expect(readSource(p.slug), p.slug).not.toMatch(/^# /m);
    }
  });
});

describe("post text", () => {
  const mdx = ["Intro words here.", "", "## First: part", "text", "```ts", "## not a heading", "```", "## Second `code` bit", ""].join("\n");

  it("derives contents with rehype-slug ids, skipping code", () => {
    expect(headingsOf(mdx)).toEqual([
      { id: "first-part", text: "First: part" },
      { id: "second-code-bit", text: "Second code bit" },
    ]);
  });

  it("calculates reading time from prose", () => {
    expect(readingMinutes("word ".repeat(660))).toBe(3);
    expect(readingMinutes("one")).toBe(1);
    for (const p of posts) expect(readingMinutes(readSource(p.slug))).toBeGreaterThan(1);
  });
});

describe("site metadata helpers", () => {
  it("escapes JSON-LD so it cannot close its script tag", () => {
    expect(jsonLd({ a: "</script><b>" })).not.toContain("</script>");
  });

  it("treats drafts-on and non-production deploys as preview", () => {
    expect(isPreview({})).toBe(false);
    expect(isPreview({ VERCEL_ENV: "production" })).toBe(false);
    expect(isPreview({ VERCEL_ENV: "preview" })).toBe(true);
    expect(isPreview({ SHOW_DRAFTS: "1" })).toBe(true);
  });
});
