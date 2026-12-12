import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";
import { PostMetaLine } from "@/components/thoughts/post-meta";
import { visiblePosts } from "@/lib/content/posts";
import { readSource, readingMinutes } from "@/lib/content/post-text";

export const metadata: Metadata = {
  title: "Thoughts",
  description: "Marginalia: notes on engineering, cryptography, music, mathematics and human nature.",
  alternates: { canonical: "/thoughts" },
};

export default function ThoughtsPage() {
  const list = visiblePosts();

  return (
    <div data-ends="white">
      <PageIntro index="03" eyebrow="Marginalia" title="Notes from the margins.">
        Writing on engineering, cryptography, music, mathematics and human nature.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          {list.length === 0 ? (
            <p className="max-w-xl rounded-2xl border border-rule bg-surface p-5 font-mono text-sm text-muted">
              Nothing published yet. The first notes are being reviewed.
            </p>
          ) : (
            <ol className="border-t-[3px] border-ink" aria-label="Articles">
              {list.map((post) => (
                <li key={post.slug} className="border-b border-rule">
                  <Link href={`/thoughts/${post.slug}`} className="group grid gap-4 py-8 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-4">
                      <PostMetaLine post={post} minutes={readingMinutes(readSource(post.slug))} />
                    </div>
                    <div className="md:col-span-8">
                      <h2 className="display text-[clamp(2rem,4.5vw,3.75rem)] transition-colors group-hover:text-accent">
                        {post.title}
                      </h2>
                      <p className="mt-3 max-w-2xl text-lg text-muted">{post.summary}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Band>
    </div>
  );
}
