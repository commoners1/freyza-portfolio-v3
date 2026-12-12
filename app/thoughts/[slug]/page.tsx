import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/layout/tone";
import { notFound } from "next/navigation";
import { PostMetaLine, formatPostDate } from "@/components/thoughts/post-meta";
import { getVisiblePost, isPublic, visiblePosts } from "@/lib/content/posts";
import { headingsOf, readSource, readingMinutes } from "@/lib/content/post-text";
import { jsonLd, site } from "@/lib/site";

/** Cache Components needs at least one param; with nothing published, a placeholder that 404s (Next docs: empty-generate-static-params). */
const PLACEHOLDER = "__none__";

export function generateStaticParams() {
  const list = visiblePosts();
  return list.length ? list.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/thoughts/[slug]">): Promise<Metadata> {
  const post = getVisiblePost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/thoughts/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [site.displayName],
    },
    // Drafts only render in dev and preview builds; never let them be indexed.
    // Published posts leave robots unset so the layout's preview noindex still applies.
    ...(isPublic(post) ? {} : { robots: { index: false, follow: false } }),
  };
}

/**
 * The whole page depends on the slug, and every slug is prerendered by
 * generateStaticParams. Reading it inside Suspense would keep the content out
 * of the static shell: hidden until a script reveals it, so blank without
 * JavaScript. Instead the route opts out of the instant-navigation check
 * (Next 16) and renders whole; navigations still load the prebuilt page.
 */
export const instant = false;

export default async function ArticlePage({ params }: PageProps<"/thoughts/[slug]">) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? undefined : getVisiblePost(slug);
  if (!post) notFound();

  const source = readSource(slug);
  const headings = headingsOf(source);
  const { default: Body } = await import(`@/content/posts/${slug}.mdx`);
  const list = visiblePosts();
  const i = list.findIndex((p) => p.slug === slug);
  const prev = list[i - 1];
  const next = list[i + 1];

  return (
    // Without previous/next links the page ends on the white article body.
    <article data-ends={prev || next ? undefined : "white"}>
      {isPublic(post) ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.summary,
              datePublished: post.publishedAt,
              dateModified: post.updatedAt ?? post.publishedAt,
              author: { "@type": "Person", name: site.displayName, alternateName: site.name, url: site.url },
              url: `${site.url}/thoughts/${post.slug}`,
            }),
          }}
        />
      ) : null}

      <header className="container-page pb-12 pt-10 md:pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          <Link href="/thoughts" className="link text-ink">
            Thoughts
          </Link>
          <span aria-hidden="true"> / </span>
          Marginalia
        </p>
        <h1 className="display mt-5 max-w-6xl text-balance text-[clamp(3rem,8vw,7.5rem)]">{post.title}</h1>
        <p className="mt-6 max-w-3xl text-[clamp(1.2rem,2vw,1.5rem)] leading-snug">{post.summary}</p>
        <div className="mt-8">
          <PostMetaLine post={post} minutes={readingMinutes(source)} />
          {post.updatedAt ? (
            <p className="mt-2 font-mono text-xs text-muted">
              Updated <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time>
            </p>
          ) : null}
        </div>
        {!isPublic(post) ? (
          <p role="note" className="mt-8 max-w-3xl rounded-2xl border-[3px] border-black bg-lime p-4 text-black">
            <strong>Draft.</strong> Waiting for review. This page only appears in development and preview builds.
          </p>
        ) : null}
      </header>

      <Band tone="white">
        <div className="container-page grid gap-12 py-[clamp(4rem,8vw,6.5rem)] lg:grid-cols-12">
          {headings.length > 1 ? (
            <nav aria-label="Contents" className="lg:col-span-3">
              <div className="lg:sticky lg:top-24">
                <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Contents</h2>
                <ol className="mt-4 space-y-2 border-l-2 border-rule pl-4">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="link text-sm">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          ) : null}

          <div className="min-w-0 lg:col-span-8 lg:col-start-5">
            <div className="article max-w-[42rem]">
              <Body />
            </div>

            {post.references.length ? (
              <section aria-labelledby="references" className="mt-16 max-w-[42rem] border-t border-rule pt-8">
                <h2 id="references" className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                  References
                </h2>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
                  {post.references.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="link">
                        {r.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>
        </div>
      </Band>

      {prev || next ? (
        <Band as="nav" tone="black" aria-label="More articles">
          <div className="container-page grid gap-4 py-[clamp(4rem,8vw,6.5rem)] md:grid-cols-2">
            {prev ? <PostLink label="Previous" post={prev} /> : <span />}
            {next ? <PostLink label="Next" post={next} /> : null}
          </div>
        </Band>
      ) : null}
    </article>
  );
}

function PostLink({ label, post }: { label: string; post: { slug: string; title: string } }) {
  return (
    <Link href={`/thoughts/${post.slug}`} className="block rounded-[1.5rem] border-[3px] border-black bg-white p-6 text-black">
      <span className="font-mono text-xs uppercase tracking-[0.14em]">{label}</span>
      <span className="display mt-2 block text-[clamp(1.75rem,3vw,2.5rem)]">{post.title}</span>
    </Link>
  );
}
