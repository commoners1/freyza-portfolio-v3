import Link from "next/link";
import type { Project } from "@/content/projects";

/** Fixed sticker colours per card, the same in both themes. */
const CARD = [
  { bg: "bg-lime", text: "text-black", soft: "text-[#2E2E2E]", chip: "border-black/70" },
  { bg: "bg-white", text: "text-black", soft: "text-[#454545]", chip: "border-black/70" },
  { bg: "bg-coal", text: "text-white", soft: "text-[#BDBDBD]", chip: "border-white/60" },
] as const;

/**
 * The work as a deck of sticker cards that stack while you scroll
 * (position: sticky, no script needed). Each card opens its case study.
 * Phones get a plain list of cards sized to their own content: iOS Safari
 * tints its toolbar from sticky layers at the screen's edge and keeps the colour.
 */
export function ProjectStack({ projects, headingLevel = 3 }: { projects: Project[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <ol className="grid gap-6 pb-8 md:auto-rows-fr">
      {projects.map((p, i) => {
        const c = CARD[i % CARD.length];
        return (
          <li key={p.slug} className="md:sticky" style={{ top: `calc(5.5rem + ${i * 1.5}rem)` }}>
            <Link
              href={`/work/${p.slug}`}
              className={`group grid h-full content-between md:min-h-[min(32rem,68svh)] gap-10 rounded-[1.75rem] border-[3px] border-black p-[clamp(1.5rem,4vw,3.25rem)] ${c.bg} ${c.text}`}
            >
              <div className="flex items-start justify-between gap-6">
                <p className={`font-mono text-xs uppercase tracking-[0.14em] ${c.soft}`}>{p.context}</p>
                <span aria-hidden="true" className="display text-[clamp(3rem,7vw,6rem)] leading-none">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div>
                <H className="display max-w-4xl text-balance text-[clamp(2.5rem,6vw,5.5rem)]">{p.title}</H>
                <p className={`mt-5 max-w-2xl text-lg ${c.soft}`}>{p.summary}</p>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-5">
                  <ul className="flex flex-wrap gap-2" aria-label="Stack">
                    {p.stack.slice(0, 5).map((s) => (
                      <li key={s} className={`rounded-full border px-3 py-1 font-mono text-xs ${c.chip}`}>
                        {s}
                      </li>
                    ))}
                  </ul>
                  <span className="inline-flex items-center gap-2 font-semibold">
                    Read the case study
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
