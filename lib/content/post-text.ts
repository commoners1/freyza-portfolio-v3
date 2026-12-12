import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";

/** Server-only: reads an article's MDX source to derive reading time and contents. */
const DIR = path.join(process.cwd(), "content", "posts");
export const WORDS_PER_MINUTE = 220;

export function postSourcePath(slug: string): string {
  return path.join(DIR, `${slug}.mdx`);
}

export function hasSource(slug: string): boolean {
  return existsSync(postSourcePath(slug));
}

export function readSource(slug: string): string {
  return readFileSync(postSourcePath(slug), "utf8");
}

/** Prose without code, imports/exports and JSX tags, for counting. */
export function proseOf(mdx: string): string {
  return mdx
    .replace(/^```[\s\S]*?^```/gm, " ")
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()|-]/g, " ");
}

export function readingMinutes(mdx: string): number {
  const words = proseOf(mdx).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export type Heading = { id: string; text: string };

/** "## " headings outside code fences, with the ids rehype-slug gives them. */
export function headingsOf(mdx: string): Heading[] {
  const slugger = new GithubSlugger();
  const withoutCode = mdx.replace(/^```[\s\S]*?^```/gm, "");
  return [...withoutCode.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const text = m[1].replace(/[*_`]/g, "").trim();
    return { id: slugger.slug(text), text };
  });
}
