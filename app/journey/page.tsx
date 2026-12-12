import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { InterestPose } from "@/components/art/interest-poses";
import { RoadJourney } from "@/components/home/road-journey";
import { Timeline } from "@/components/journey/timeline";
import { PageIntro } from "@/components/layout/page-intro";
import { tone, WaveEdge, type Tone } from "@/components/layout/tone";
import { education, formatMonth, milestones, roles } from "@/content/experience";
import { interests } from "@/content/interests";

export const metadata: Metadata = {
  title: "Journey",
  description: "Roles and dates from consulting to team lead, education, and what Freyza does away from the keyboard.",
  alternates: { canonical: "/journey" },
};

export default function JourneyPage() {
  return (
    <>
      <PageIntro index="02" eyebrow="Journey" title="Consulting, code, an island in the Pacific, and a team to lead.">
        Where I have worked, what I learned there, and what I do when I am not at a keyboard.
      </PageIntro>

      <RoadJourney milestones={milestones} label="Career road: one signpost per role, scroll sideways to see them all" />

      <Section id="tracks" tone="white" index="A" eyebrow="Roles and dates" title="Some roads ran side by side.">
        <p className="mb-10 max-w-2xl text-lg text-muted">
          Consulting, then full-stack work, a stint abroad, then leading a team while still writing code. Since late 2025 some roles have run in
          parallel, so they get their own tracks.
        </p>
        <Timeline roles={roles} />
      </Section>

      <Section id="education" tone="black" index="B" eyebrow="Education" title="The degree.">
        <div className="grid gap-8 rounded-[1.75rem] border-[3px] border-black bg-white p-[clamp(1.5rem,4vw,3rem)] text-black lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95]">{education.degree}</h3>
            <p className="mt-3 text-lg font-semibold">{education.school}</p>
            <p className="mt-1 text-[#454545]">
              {education.major}, {education.concentration} concentration
            </p>
            <p className="mt-4 inline-block rounded-full border-2 border-black bg-lime px-3 py-1 font-mono text-sm font-semibold">
              <time dateTime={education.date}>{formatMonth(education.date)}</time>
            </p>
          </div>
          <div className="lg:col-span-7">
            <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#454545]">Coursework included</h4>
            <ul className="mt-4 flex flex-wrap gap-2">
              {education.coursework.map((c) => (
                <li key={c} className="rounded-full border-2 border-black px-3 py-1 font-mono text-sm">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="personal" tone="white" index="C" eyebrow="Off the clock" title="The rest of the map.">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {interests.map((it) => (
            <li key={it.id} className="flex gap-5 rounded-[1.5rem] border border-rule bg-surface p-5">
              <div aria-hidden="true" className="sticker w-24 shrink-0 self-start bg-white">
                <svg viewBox="0 0 200 220" className="block size-full p-[6%]">
                  <InterestPose id={it.id} />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold">{it.label}</h3>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-muted">{it.line}</p>
                <p className="mt-3 text-muted">{it.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <section aria-labelledby="closing" {...tone("black")} className="relative">
        <WaveEdge />
        <div className="container-page pb-28 pt-[clamp(4rem,9vw,8rem)]">
          <div className="rounded-[1.75rem] border-[3px] border-black bg-lime p-[clamp(1.5rem,5vw,4rem)] text-black">
            <h2 id="closing" className="display max-w-4xl text-balance text-[clamp(2.5rem,6vw,5.5rem)]">
              Knowledge gives us the ability to build. Character decides what we build for.
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/work" className="btn bg-black text-white">
                See the work
              </Link>
              <Link href="/contact" className="btn border-2 border-black">
                Say hi
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Section({ id, tone: t, index, eyebrow, title, children }: { id: string; tone: Tone; index: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} {...tone(t)} className="relative">
      <WaveEdge />
      <div className="container-page py-[clamp(4rem,9vw,8rem)]">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          <span aria-hidden="true">{index} · </span>
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className="display mt-4 mb-10 max-w-5xl text-balance text-[clamp(3rem,7vw,6.5rem)]">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
