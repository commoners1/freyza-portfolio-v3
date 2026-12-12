import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/layout/tone";
import { PageIntro } from "@/components/layout/page-intro";
import { experiments } from "@/content/lab";

export const metadata: Metadata = {
  title: "Lab",
  description: "Small interactive experiments: geometry that finds its order, and a cipher to crack. Every one works by keyboard and touch.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <div data-ends="white">
      <PageIntro index="04" eyebrow="Laboratory" title="Things to poke at.">
        Small experiments about patterns: how they hide, and how they show up once you look the right way. Each one works by keyboard and touch, and none
        of it is needed to use the rest of the site.
      </PageIntro>
      <Band tone="white">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <ul className="grid gap-5 md:grid-cols-2">
            {experiments.map((x, i) => (
              <li key={x.slug}>
                <Link
                  href={`/lab/${x.slug}`}
                  className={`group flex h-full flex-col rounded-[1.75rem] border-[3px] border-black p-[clamp(1.5rem,3vw,2.5rem)] text-black transition-transform duration-150 hover:-translate-y-1 ${
                    i % 2 ? "bg-white" : "bg-lime"
                  }`}
                >
                  <span className="font-mono text-xs uppercase tracking-[0.14em]">Experiment {String(i + 1).padStart(2, "0")}</span>
                  <span className="display mt-4 text-[clamp(2.5rem,5vw,4rem)]">{x.title}</span>
                  <span className="mt-3 max-w-md text-lg">{x.summary}</span>
                  <span className="mt-auto flex flex-wrap gap-2 pt-6">
                    {x.tags.map((t) => (
                      <span key={t} className="rounded-full border-2 border-black px-3 py-0.5 font-mono text-xs">
                        {t}
                      </span>
                    ))}
                    <span aria-hidden="true" className="ml-auto font-mono text-lg">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Band>
    </div>
  );
}
