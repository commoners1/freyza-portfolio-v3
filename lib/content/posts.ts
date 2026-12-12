import { CATEGORIES, posts as allPosts, type PostMeta } from "@/content/posts";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Every problem with the post list, so a bad entry fails the build with a clear message. */
export function validatePosts(list: PostMeta[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const p of list) {
    const at = `post "${p.slug}"`;
    if (!SLUG.test(p.slug)) errors.push(`${at}: slug must be kebab-case`);
    if (seen.has(p.slug)) errors.push(`${at}: duplicate slug`);
    seen.add(p.slug);
    if (!p.title.trim()) errors.push(`${at}: missing title`);
    if (p.summary.trim().length < 40) errors.push(`${at}: summary too short`);
    if (!CATEGORIES.includes(p.category)) errors.push(`${at}: unknown category "${p.category}"`);
    for (const d of [p.publishedAt, p.updatedAt]) if (d !== undefined && !DATE.test(d)) errors.push(`${at}: bad date "${d}"`);
    if (p.status === "published" && !p.publishedAt) errors.push(`${at}: published without publishedAt`);
    if (p.updatedAt && p.publishedAt && p.updatedAt < p.publishedAt) errors.push(`${at}: updatedAt before publishedAt`);
    for (const r of p.references) if (!r.url.startsWith("https://")) errors.push(`${at}: reference must use https (${r.url})`);
  }
  return errors;
}

const errors = validatePosts(allPosts);
if (errors.length) throw new Error(`Invalid content/posts.ts:\n${errors.join("\n")}`);

/** Drafts show in `next dev` and preview builds only. Preview builds are noindex. */
export function draftsVisible(env: Record<string, string | undefined> = process.env): boolean {
  return env.SHOW_DRAFTS === "1" || env.NODE_ENV === "development";
}

export function isPublic(p: PostMeta): boolean {
  return p.status === "published" && !!p.publishedAt;
}

/** Posts to list and route: published ones newest first, then (when visible) drafts. */
export function visiblePosts(list: PostMeta[] = allPosts, showDrafts = draftsVisible()): PostMeta[] {
  const published = list.filter(isPublic).sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!));
  return showDrafts ? [...published, ...list.filter((p) => !isPublic(p))] : published;
}

export function getVisiblePost(slug: string): PostMeta | undefined {
  return visiblePosts().find((p) => p.slug === slug);
}
