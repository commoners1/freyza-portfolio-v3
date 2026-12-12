import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { DeskScene } from "@/components/art/desk-scene";
import { Burst, RoleBadge } from "@/components/art/stickers";
import { Constellation } from "@/components/home/constellation";
import { HomeMotion } from "@/components/home/home-motion";
import { RoadJourney } from "@/components/home/road-journey";
import { ContactLinks } from "@/components/contact/contact-links";
import { StickerPicker } from "@/components/home/sticker-picker";
import { Thread } from "@/components/home/thread";
import { tone, WaveEdge, type Tone } from "@/components/layout/tone";
import { ProjectStack } from "@/components/work/project-stack";
import { milestones, roles } from "@/content/experience";
import { interests } from "@/content/interests";
import { featuredProjects, projects } from "@/content/projects";
import { jsonLd, site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Structured data limited to approved facts: name, role, site and the public profiles. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.displayName,
  // Both names find this page: the short one used on the site and the full one.
  alternateName: site.name,
  jobTitle: "Software Engineer",
  url: site.url,
  sameAs: [site.linkedin, site.github, site.githubOld],
};

export default function Home() {
  return (
    <div data-thread-root className="relative overflow-x-clip">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
      <Thread />
      <HomeMotion />
      <Hero />

      <Chapter id="work" tone="white" index="01" eyebrow="The work" title="Complex problems. Meaningful solutions.">
        <ProjectStack projects={featuredProjects} />
        <p className="mt-4">
          <Link href="/work" className="group inline-flex items-center gap-3 rounded-full border-[3px] border-black bg-black px-6 py-3 font-semibold text-white">
            All {projects.length} projects
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </p>
      </Chapter>

      <section id="journey" data-chapter="The journey" aria-labelledby="journey-title" {...tone("black")} className="relative z-20">
        <WaveEdge />
        <RoadJourney milestones={milestones} label="Career road: one signpost per role, scroll sideways to see them all">
          <div className="container-page">
            <ChapterHead id="journey" index="02" eyebrow="The journey" title="Seven years on the road, so far." compact />
          </div>
        </RoadJourney>
      </section>

      <Chapter id="curiosity" tone="white" index="03" eyebrow="Curiosity" title="Nothing is isolated. Everything connects.">
        <p className="-mt-4 mb-12 max-w-2xl text-lg text-muted">Six things I keep coming back to. Pick one and see what I get up to.</p>
        <Constellation items={interests} />
        <p className="mt-14">
          <Link href="/lab/order-within-chaos" className="group inline-flex items-center gap-3 rounded-full border-[3px] border-black bg-lime px-6 py-3 font-semibold text-black">
            There is a star hiding in thirty dots. Find it in the lab
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </p>
      </Chapter>

      <Chapter id="contact" tone="black" index="04" eyebrow="Contact" title="So… what brings you here?">
        <StickerPicker />
        <ContactLinks />
      </Chapter>
    </div>
  );
}

/**
 * "Where I've built": the client named in the case studies, then every employer, newest first, by the short
 * names the road signs use (with the country when it was abroad). All from content/, nothing added here.
 */
const BUILT = ["UNICEF Indonesia", ...new Set([...roles].reverse().map((r) => (r.place ? `${r.short}, ${r.place.split(", ").at(-1)}` : r.short)))];

const HERO_NAME =
  "display -ml-[0.03em] block text-[clamp(5.5rem,25.5vw,24.5rem)] [@media(orientation:landscape)_and_(max-height:32rem)]:text-[min(25.5vw,40svh)]";

function Hero() {
  return (
    <section aria-labelledby="hero-title" data-chapter="Intro" {...tone("black")} className="container-page pb-28 pt-4 md:pt-8">
      {/* Not a stacking context, so the copy below can rise above the thread while the h1 stays under it. */}
      <div className="relative">
        <h1 id="hero-title" className="relative z-[1]">
          <span data-thread-hero data-intro="chars" className={HERO_NAME}>
            Freyza
          </span>
          <span className="sr-only">{" "}Kusuma, software engineer and curious mind</span>
        </h1>
        {/* The thread weaves through the name: an exact copy sits above it, masked (thread.tsx) to show only
            these letters (R, Y, A), so the line passes under them and over the rest. Same intro, same place. */}
        <span aria-hidden="true" data-thread-front="1,3,5" data-intro="chars" className={`${HERO_NAME} pointer-events-none absolute inset-x-0 top-0 z-20`}>
          Freyza
        </span>
      </div>
      <div
        data-intro="pop"
        className="absolute right-[calc(var(--pad)+1vw)] top-[clamp(0rem,2vw,2rem)] z-20 w-[clamp(4.75rem,10.5vw,9.5rem)] -rotate-12"
      >
        <Burst>
          Since
          <br />
          2019
        </Burst>
      </div>

      {/* Text and card share their top edge, so the buttons land on the first screen of most laptops. */}
      <div className="mt-[clamp(1rem,3vw,2.5rem)] grid items-start gap-[clamp(3rem,5vw,5rem)] lg:grid-cols-[1fr_1.05fr]">
        <div data-intro="rise" className="flex flex-col lg:self-stretch">
          <p className="flex items-center gap-2.5 font-mono text-[0.8rem] uppercase tracking-[0.08em] text-muted">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full border-2 border-black bg-lime" />
            <span data-scramble>{site.role}</span>
          </p>
          <p className="mt-4 max-w-[19em] text-[clamp(1.3rem,2.3vw,2rem)] font-medium leading-[1.22] tracking-[-0.018em]">
            I build the systems that{" "}
            <span className="whitespace-nowrap">
              <mark className="mark">connect people</mark>:
            </span>{" "}
            donation platforms, ERPs, and middleware that keeps two worlds in agreement.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#work" className="btn btn-fill">
              See the work <span aria-hidden="true">↓</span>
            </Link>
            <Link href="#contact" className="btn btn-ghost">
              Say hi
            </Link>
          </div>
          {/* Closes the column on the card's bottom line (level with the fig. caption), now the text sits at the top. */}
          <div className="mt-12 lg:mt-auto lg:pt-12">
            <p id="built-title" className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              Where I&apos;ve built
            </p>
            {/* Names never break. Phones: they flow, a dot before each (so no line starts with a stray separator).
                From sm: three columns sized to their widest name, so the rows line up and none is left alone. */}
            <ul
              aria-labelledby="built-title"
              className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium text-ink/80 sm:grid sm:grid-cols-[repeat(3,auto)] sm:justify-start"
            >
              {BUILT.map((name) => (
                <li key={name} className="flex items-center gap-x-2 whitespace-nowrap">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-lime" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <figure className="relative">
          <div data-intro="card" className="sticker bg-lime">
            <DeskScene className="block h-auto w-full" />
          </div>
          <div
            data-intro="pop"
            className="absolute -top-11 z-10 w-[clamp(5.5rem,10.5vw,8.6rem)] max-lg:right-1 max-lg:rotate-6 lg:-left-8 lg:-rotate-6"
          >
            <RoleBadge className="block w-full" />
          </div>
          <figcaption className="mt-3 font-mono text-xs text-muted">fig.01 · late shift, lamp on, headphones in</figcaption>
        </figure>
      </div>
    </section>
  );
}

function ChapterHead({ id, index, eyebrow, title, compact = false }: { id: string; index: string; eyebrow: string; title: string; compact?: boolean }) {
  return (
    <header className={`relative ${compact ? "mb-2" : "mb-[clamp(2.5rem,5vw,4.5rem)]"}`}>
      {compact ? null : (
        <span data-thread-node aria-hidden="true" className="absolute top-2 size-px" style={{ left: "calc(var(--pad) / -2)" }} />
      )}
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
        <span aria-hidden="true">{index} · </span>
        {eyebrow}
      </p>
      <h2
        id={`${id}-title`}
        data-split={compact ? undefined : ""}
        className={`display mt-4 max-w-5xl text-balance ${compact ? "text-[clamp(2.5rem,6vw,5.5rem)]" : "text-[clamp(3.25rem,8.5vw,8.5rem)]"}`}
      >
        {title}
      </h2>
    </header>
  );
}

function Chapter({ id, tone: t, index, eyebrow, title, children }: { id: string; tone: Tone; index: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} data-chapter={eyebrow} aria-labelledby={`${id}-title`} {...tone(t)} className="relative scroll-mt-20 py-[clamp(5rem,11vw,9.5rem)]">
      <WaveEdge />
      <div className="container-page">
        <ChapterHead id={id} index={index} eyebrow={eyebrow} title={title} />
        {children}
      </div>
    </section>
  );
}
