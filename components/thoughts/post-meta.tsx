import type { PostMeta } from "@/content/posts";
import { isPublic } from "@/lib/content/posts";

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatPostDate(iso: string): string {
  return DATE.format(new Date(`${iso}T00:00:00Z`));
}

/**
 * Category, then date (or Draft) · reading time, as one quiet mono line. On
 * phones the category sits on its own row and date · reading time stay
 * together on the second, rather than wrapping wherever the width runs out.
 */
export function PostMetaLine({ post, minutes }: { post: PostMeta; minutes: number }) {
  return (
    <p className="flex flex-col items-start gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
      <span className="rounded-full border border-rule px-2.5 py-0.5 text-ink">{post.category}</span>
      <span className="flex flex-wrap items-center gap-x-2">
        {isPublic(post) ? (
          <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt!)}</time>
        ) : (
          <span className="rounded-full bg-fill px-2.5 py-0.5 font-semibold text-on-fill">Draft · not published</span>
        )}
        <span aria-hidden="true">·</span>
        <span>{minutes} min read</span>
      </span>
    </p>
  );
}
