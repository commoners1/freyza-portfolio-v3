# freyza. — The Unseen Connection

The personal portfolio of Freyza Fachrurrozi Kusuma, software engineer.

The idea behind it: the things I'm curious about (engineering, deduction, music, people) are connected, even when the connection isn't obvious. A thread runs through the home page to tie them together, and a hand-drawn stickman keeps you company along the way.

## What's inside

- **Work:** case studies of systems I've built. Each has the problem, how the system is shaped and the hard parts, with an interactive architecture diagram.
- **Journey:** my career so far, role by role. The home page tells the same story as a road you scroll along.
- **Thoughts:** articles on engineering and the things around it, written in MDX.
- **Lab:** small interactive experiments: *order within chaos*, *harmonic curves* (with sound) and a cipher to crack.
- **Contact:** LinkedIn, email and GitHub.

Built to be fast and accessible:

- static pages;
- motion that respects `prefers-reduced-motion`;
- a lighter start on slow connections;
- readable with JavaScript turned off;
- checked with axe in the browser tests.

No backend, no tracking.

## Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16.5 (App Router, static output), React 19.3 |
| Language | TypeScript 6.0 (strict) |
| Styling | Tailwind CSS 4.3 |
| Motion | GSAP 3.15 |
| Articles | MDX with Shiki |
| Tests | Vitest 5 (unit), Playwright 1.65 with axe (browser) |

## Running it locally

Needs Node 24 and pnpm (the version is pinned in `package.json`).

```sh
pnpm install
pnpm dev
```

For the browser tests, install the browsers once: `pnpm exec playwright install chromium`. Add `firefox webkit` for the cross-browser run.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local dev server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Route types + `tsc --noEmit` |
| `pnpm test` | Unit tests, including WCAG contrast checks for both section tones |
| `pnpm build` | Production build |
| `pnpm e2e` | Browser tests against the production build (run `pnpm build` first). It also builds and serves a drafts-on preview on port 3101 to test articles. |
| `pnpm e2e:browsers` | The same browser tests in Firefox, desktop Safari (WebKit) and iPhone 15 (WebKit) |
| `pnpm check` | lint + typecheck + unit tests + build |

CI runs install, audit, lint, typecheck, unit tests, build and the Chromium browser tests on every push to `main` and on pull requests.

## Environment variables

All are optional.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata, the sitemap and social cards. Defaults to `https://freyzakusuma.vercel.app`. |
| `SHOW_DRAFTS=1` | Preview build: draft articles render, every page is `noindex` and `robots.txt` disallows all. Never set it in production. |
| `NEXT_DIST_DIR` | Build output folder (the preview build in the browser tests uses `.next-preview`). |

Non-production Vercel deploys (`VERCEL_ENV` other than `production`) are also treated as previews and are not indexed.

## Where things are

| Path | What's there |
| --- | --- |
| `app/` | Routes, metadata, the sitemap, `robots.txt` and the generated social cards |
| `components/home/` | The home page: the thread, the career road, the interests map |
| `components/layout/` | Header, mobile menu, the pill navigation, footer, page transitions, the corner character |
| `components/art/` | The stickman illustrations (SVG) |
| `components/work/` | The case-study architecture diagrams |
| `components/lab/` | The Lab experiments |
| `lib/geometry/`, `lib/lab/` | The Lab experiments' pure, tested logic |
| `content/` | Case studies, career roles, interests and article metadata (`posts.ts`) |
| `content/posts/` | Article bodies, as `*.mdx` |
| `lib/content/` | Article validation (bad metadata fails the build), visibility, reading time, contents |
| `lib/site.ts` | Name, role, navigation, links, canonical URL |
| `lib/theme/` | Colour tokens for the black and white sections, and the inline script that runs before paint |
| `tests/` | Unit tests (`unit/`) and browser tests (`e2e/`) |

## Publishing an article

New articles start as drafts in `content/posts.ts`. They appear only in `pnpm dev` or a `SHOW_DRAFTS=1` preview.

To publish one, set `status: "published"` and `publishedAt: "YYYY-MM-DD"`. The build checks slugs, dates, categories and reference links. The article then joins the index, the sitemap and gets its own social card.

## Deploying and rolling back

The site is built for Vercel: the proxy, Cache Components and social-card generation work there without extra setup.

**Deploy:**

1. Import the repository with framework *Next.js*, Node 24, install command `pnpm install --frozen-lockfile` and build command `pnpm build`.
2. Set `NEXT_PUBLIC_SITE_URL` to the production domain. Never set `SHOW_DRAFTS` in production.
3. Check a preview deploy first, then promote it to production.

**Roll back:** in the Vercel dashboard, open Deployments, choose the last good production deploy and select *Instant Rollback*. With the CLI, run `vercel rollback <deployment-url>`. Then `git revert` the bad commit on `main`, so the repository matches what is live.

## Rights

The writing, illustrations and code here are © Freyza Fachrurrozi Kusuma. No licence is granted to reuse them.

The display font, Anton, is under the SIL Open Font License (see `assets/fonts/OFL-Anton.txt`).
