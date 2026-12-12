import { getVisiblePost, visiblePosts } from "@/lib/content/posts";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = "Article by Freyza Kusuma";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  const list = visiblePosts();
  return list.length ? list.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getVisiblePost((await params).slug);
  return ogCard({ eyebrow: `Marginalia · ${post?.category ?? "Thoughts"}`, title: post?.title ?? "Notes from the margins." });
}
