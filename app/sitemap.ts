import type { MetadataRoute } from "next";
import { experiments } from "@/content/lab";
import { projects } from "@/content/projects";
import { isPublic, visiblePosts } from "@/lib/content/posts";
import { site } from "@/lib/site";

/**
 * Public routes only: drafts never appear, even in preview builds.
 * lastModified only where a real date exists (articles); no invented dates.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/journey", "/thoughts", "/lab", "/contact"].map((p) => ({ url: `${site.url}${p}` }));
  const cases = projects.map((p) => ({ url: `${site.url}/work/${p.slug}` }));
  const lab = experiments.map((x) => ({ url: `${site.url}/lab/${x.slug}` }));
  const articles = visiblePosts()
    .filter(isPublic)
    .map((p) => ({ url: `${site.url}/thoughts/${p.slug}`, lastModified: p.updatedAt ?? p.publishedAt }));
  return [...pages, ...cases, ...lab, ...articles];
}
