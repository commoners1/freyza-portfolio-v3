import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/layout/tone";
import { notFound } from "next/navigation";
import { ArchitectureExplorer } from "@/components/work/architecture-explorer";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { type: "article", title: project.title, description: project.summary },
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

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const hasHard = project.hard.length > 0;

  return (
    <article data-ends={hasHard ? "white" : undefined}>
      <header className="container-page pb-14 pt-10 md:pt-16">
        <p className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-muted">
          <Link href="/work" className="link text-ink">
            Work
          </Link>
          <span aria-hidden="true">/</span>
          <span>Case {String(index + 1).padStart(2, "0")}</span>
          <span aria-hidden="true">·</span>
          <span>{project.context}</span>
        </p>
        <h1 className="display mt-5 max-w-6xl text-balance text-[clamp(3.25rem,9vw,8.5rem)]">{project.title}</h1>
        <p className="mt-6 max-w-3xl text-[clamp(1.2rem,2vw,1.6rem)] leading-snug">{project.summary}</p>
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-rule px-3 py-1 font-mono text-xs">
              {s}
            </li>
          ))}
        </ul>
      </header>

      <Band as="section" tone="white" aria-labelledby="flow">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <h2 id="flow" className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            How it fits together
          </h2>
          <div className="mt-5">
            <ArchitectureExplorer architecture={project.architecture} />
          </div>
        </div>
      </Band>

      <Band tone="black">
        <div className="container-page grid gap-14 py-[clamp(4rem,8vw,6.5rem)] lg:grid-cols-12">
        <section aria-labelledby="problem"   className="lg:col-span-5">
            <h2 id="problem" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              The problem
            </h2>
            <p className="mt-5 text-lg">{project.problem}</p>
          </section>
          <section aria-labelledby="built" className="lg:col-span-7">
            <h2 id="built" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              What was built
            </h2>
            <ul className="mt-5 space-y-3 text-lg">
              {project.built.map((b) => (
                <li key={b} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-2.5 shrink-0 rounded-full border-2 border-black bg-lime" />
                  {b}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Band>

      {hasHard ? (
        <Band as="section" tone="white" aria-labelledby="hard">
          <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
            <h2 id="hard" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              The hard parts
            </h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {project.hard.map((h) => (
                <li key={h.title} className="rounded-[1.5rem] border border-rule bg-surface p-6">
                  <h3 className="text-xl font-semibold">{h.title}</h3>
                  <p className="mt-3 text-muted">{h.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ) : null}

      {/* Without hard parts the next bands flip, so black and white still alternate. */}
      <Band tone={hasHard ? "black" : "white"}>
        <div className="container-page grid gap-14 py-[clamp(4rem,8vw,6.5rem)] lg:grid-cols-12">
          <section aria-labelledby="part" className="lg:col-span-6">
            <h2 id="part" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              My part
            </h2>
            <p className="mt-5 max-w-2xl border-l-4 border-lime pl-4 text-lg">{project.note}</p>
          </section>
          <section aria-labelledby="evidence" className="lg:col-span-6">
            <h2 id="evidence" className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              What you can check
            </h2>
            {project.link ? (
              <p className="mt-5 text-lg">
                {project.link.kind === "source" ? "The source code" : "The live site"}:{" "}
                <a href={project.link.href} rel="noopener noreferrer" target="_blank" className="link font-medium [overflow-wrap:anywhere]">
                  {project.link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : (
              <p className="mt-5 text-lg">{project.noLink ?? "Nothing public to link to: this is an internal system."}</p>
            )}
            <p className="mt-3 text-muted">Outcome figures stay off this page until they are verified. No estimates stand in for them.</p>
          </section>
        </div>
      </Band>

      <Band as="nav" tone={hasHard ? "white" : "black"} aria-label="Next case study">
        <div className="container-page py-[clamp(4rem,8vw,6.5rem)]">
          <Link href={`/work/${next.slug}`} className="group block rounded-[1.75rem] border-[3px] border-black bg-lime p-[clamp(1.5rem,4vw,3rem)] text-black">
            <span className="font-mono text-xs uppercase tracking-[0.14em]">Next case</span>
            <span className="display mt-3 block text-[clamp(2.25rem,5vw,4.5rem)]">
              {next.title} <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
      </Band>
    </article>
  );
}
