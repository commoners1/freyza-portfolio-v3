export const site = {
  name: "Freyza Fachrurrozi Kusuma",
  /** The shorter name used on the site: title, hero and footer. */
  displayName: "Freyza Kusuma",
  shortName: "Freyza",
  wordmark: "freyza.",
  role: "Software Engineer / Curious Mind",
  tagline: "Observe. Connect. Create.",
  description:
    "Freyza Fachrurrozi Kusuma (Freyza Kusuma) is a software engineer exploring the patterns behind technology and human nature.",
  // Public contact details, approved for publication.
  linkedin: "https://www.linkedin.com/in/freyza-kusuma-157f05/",
  email: "ordinaryadventurer75@gmail.com",
  // The older account holds earlier and personal projects.
  github: "https://github.com/commoners1",
  githubOld: "https://github.com/08freyza",
  copyrightYear: 2026,
  /**
   * Canonical origin for metadata, sitemap and social cards. Set
   * NEXT_PUBLIC_SITE_URL to the production domain; this is the default.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://freyzakusuma.vercel.app").replace(/\/$/, ""),
} as const;

export type NavItem = { href: string; label: string; index: string };

// Lab is in the navigation because it has finished experiments.
export const nav: NavItem[] = [
  { href: "/work", label: "Work", index: "01" },
  { href: "/journey", label: "Journey", index: "02" },
  { href: "/thoughts", label: "Thoughts", index: "03" },
  { href: "/lab", label: "Lab", index: "04" },
  { href: "/contact", label: "Contact", index: "05" },
];

/** Preview builds (drafts on, or a non-production Vercel deploy) must not be indexed. */
export function isPreview(env: Record<string, string | undefined> = process.env): boolean {
  return env.SHOW_DRAFTS === "1" || (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "production");
}

/** JSON for a <script type="application/ld+json">, safe against "</script>" breakouts. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
