import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/content/projects";
import { visiblePosts } from "@/lib/content/posts";

/**
 * Real 404s for unknown slugs. With Cache Components a page-level notFound()
 * streams after a 200 shell, so the status is decided here instead.
 * Articles: only published ones (plus drafts in dev/preview) exist.
 */
const CASE_SLUGS = new Set(projects.map((p) => p.slug));
const POST_SLUGS = new Set(visiblePosts().map((p) => p.slug));

export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  const known = section === "work" ? CASE_SLUGS : POST_SLUGS;
  if (slug && !known.has(slug)) return NextResponse.rewrite(new URL("/_not-found-slug", request.url));
}

export const config = { matcher: ["/work/:slug", "/thoughts/:slug"] };
