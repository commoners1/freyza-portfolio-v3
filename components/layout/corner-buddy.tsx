"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Hand, Head, INK, LIME, Noodle, type Eyes, type Mouth } from "@/components/art/toon";

type Pose = { eyes: Eyes; mouth: Mouth; say: string; headphones?: boolean; wave?: boolean };

/** One mood per home chapter (keyed by data-chapter) and per page. */
export const POSES = {
  Intro: { eyes: "chill", mouth: "smirk", say: "yo.", headphones: true },
  Work: { eyes: "glasses", mouth: "flat", say: "shipping…" },
  Journey: { eyes: "shades", mouth: "smile", say: "road trip!" },
  Curiosity: { eyes: "up", mouth: "whistle", say: "hmm?" },
  Thoughts: { eyes: "closed", mouth: "smirk", say: "thinking…", headphones: true },
  Contact: { eyes: "chill", mouth: "smile", say: "say hi!", wave: true },
  Lost: { eyes: "up", mouth: "flat", say: "lost?" },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

const CHAPTER_POSE: Record<string, PoseName> = {
  Intro: "Intro",
  "The work": "Work",
  "The journey": "Journey",
  Curiosity: "Curiosity",
  Contact: "Contact",
};

/** The mood for a page outside the home chapters. */
export function poseForPath(pathname: string): PoseName {
  const section = pathname.split("/")[1] ?? "";
  const bySection: Record<string, PoseName> = {
    "": "Intro",
    work: "Work",
    journey: "Journey",
    thoughts: "Thoughts",
    lab: "Curiosity",
    contact: "Contact",
  };
  return bySection[section] ?? "Lost";
}

/**
 * The character in the corner of every page.
 * It peeks up from the bottom-right edge, ducks while you scroll and pops
 * back up when you stop. It wears the mood of the page, and on the home page
 * the mood of the chapter in view. Decorative and click-through; with
 * reduced motion it simply stays up and changes mood. On phones it stays
 * out of the home hero (it would sit on the buttons), and its speech bubble
 * only pops up for a moment (globals.css).
 */
export function CornerBuddy() {
  const pathname = usePathname() ?? "/";
  const [chapter, setChapter] = useState<{ path: string; name: PoseName } | null>(null);
  const [ducking, setDucking] = useState(false);
  const idle = useRef<number | undefined>(undefined);

  // Pages with chapters (the home page) switch mood as each crosses the middle of the screen.
  useEffect(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>("[data-chapter]")];
    if (chapters.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const name = CHAPTER_POSE[e.target.getAttribute("data-chapter") ?? ""];
          if (e.isIntersecting && name) setChapter({ path: pathname, name });
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setDucking(true);
      window.clearTimeout(idle.current);
      idle.current = window.setTimeout(() => setDucking(false), 280);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle.current);
    };
  }, []);

  // A chapter seen on another page never leaks onto this one.
  const name = chapter?.path === pathname ? chapter.name : poseForPath(pathname);
  const pose: Pose = POSES[name];
  const away = pathname === "/" && name === "Intro";

  return (
    <div aria-hidden="true" data-buddy={name} className={`buddy ${ducking ? "is-ducking" : ""} ${away ? "is-away" : ""}`}>
      <p key={name} className="buddy-say">
        {pose.say}
      </p>
      {/* On phones this is a round badge beside the pill nav; from md the character peeks up from the edge. */}
      <span className="buddy-frame">
      <svg viewBox="0 0 120 112" className="block w-full overflow-visible">
        {pose.wave ? (
          <g className="buddy-wave">
            <Noodle d="M92 104Q104 86 108 62" w={7} />
            <Hand x={108} y={58} />
          </g>
        ) : null}
        <path d="M16 116C16 92 34 82 60 82C86 82 104 92 104 116Z" fill={LIME} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <Head cx={60} cy={50} r={30} eyes={pose.eyes} mouth={pose.mouth} headphones={pose.headphones} />
      </svg>
      </span>
    </div>
  );
}
