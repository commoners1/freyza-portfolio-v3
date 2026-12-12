"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";

/**
 * Floating pill at the bottom of the screen: where you are, plus the
 * one action that matters. On the home page "where" follows the chapter in
 * view ([data-chapter]); elsewhere it is the page name.
 */
export function PillNav() {
  const pathname = usePathname() ?? "/";
  const [chapter, setChapter] = useState<string | null>(null);
  const home = pathname === "/";

  useEffect(() => {
    if (!home) return;
    const sections = document.querySelectorAll<HTMLElement>("[data-chapter]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setChapter(e.target.getAttribute("data-chapter"));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [home]);

  const page = nav.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`))?.label;
  const where = home ? (chapter ?? "Intro") : (page ?? "Elsewhere");

  return (
    // Phones: on the left, so the corner character can peek up beside it. From md: centred.
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 flex items-center md:left-1/2 md:-translate-x-1/2 gap-1 rounded-full border border-white/10 bg-coal/90 p-1.5 text-sm text-white backdrop-blur-md">
      {/* Under 24rem (the narrowest phones) "Now:" goes, so the pill still leaves room for the corner character. */}
      <span aria-hidden="true" className="flex items-center gap-2 whitespace-nowrap px-3.5 py-2 max-[24rem]:px-2.5">
        <span className="size-[7px] rounded-full bg-lime" />
        <span className="opacity-65 max-[24rem]:hidden">Now:</span> {where}
      </span>
      <Link
        href={home ? "#contact" : "/contact"}
        className="whitespace-nowrap rounded-full border-2 border-black bg-lime px-4 py-2 font-semibold text-black"
      >
        Let&apos;s talk
      </Link>
    </div>
  );
}
