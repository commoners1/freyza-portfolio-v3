"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { WAVE_D } from "@/components/layout/tone";
import { followViewport, placeOverViewport } from "@/components/layout/viewport-frame";
import { nav } from "@/lib/site";

type Phase = "idle" | "covering" | "covered" | "revealing";

const COVER_MS = 280;
const REVEAL_MS = 380;
/** Keep the curtain up at least this long once it covers, so the destination reads. */
const HOLD_MS = 120;
/** If the next page never arrives, lift the curtain anyway. */
const STUCK_MS = 4000;
/** The word on the curtain: where you are going. */
export function curtainLabel(pathname: string): string {
  const section = `/${pathname.split("/")[1] ?? ""}`;
  return nav.find((n) => n.href === section)?.label ?? "Home";
}

/** An internal page link worth a transition, or null for anything the browser should handle. */
export function transitionTarget(event: MouseEvent, current: URL): URL | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const a = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.getAttribute("rel")?.includes("external")) return null;
  const url = new URL(a.href, current);
  if (url.origin !== current.origin) return null;
  // Same page (including in-page anchors): let the browser scroll.
  if (url.pathname === current.pathname && url.search === current.search) return null;
  return url;
}

/**
 * The page transition. Clicking an internal link
 * draws a black curtain up over the page, with a wave on its leading edge
 * and the destination's name; the next page loads behind it, and the
 * curtain lifts away. Back and forward navigate at once. Under reduced
 * motion links behave normally. Decorative: Next's route announcer still
 * tells assistive technology about the new page.
 */
export function Curtain() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("Home");
  const pending = useRef<string | null>(null);
  const coveredAt = useRef(0);
  const timers = useRef<number[]>([]);
  const frameRef = useRef<HTMLDivElement>(null);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const onClick = (event: MouseEvent) => {
      if (!motion.matches || pending.current) return;
      const url = transitionTarget(event, new URL(window.location.href));
      if (!url) return;
      // Captured before Next's <Link> sees it: preventDefault stops its own navigation.
      event.preventDefault();
      const href = url.pathname + url.search + url.hash;
      pending.current = url.pathname;
      placeOverViewport(frameRef.current);
      setLabel(curtainLabel(url.pathname));
      setPhase("covering");
      later(() => {
        setPhase("covered");
        coveredAt.current = performance.now();
        router.push(href);
      }, COVER_MS);
      later(() => {
        if (pending.current) {
          pending.current = null;
          setPhase("revealing");
          later(() => setPhase("idle"), REVEAL_MS);
        }
      }, STUCK_MS);
    };
    document.addEventListener("click", onClick, true);
    const list = timers.current;
    return () => {
      document.removeEventListener("click", onClick, true);
      list.forEach((t) => window.clearTimeout(t));
    };
  }, [router]);

  // While it runs, keep the frame over the viewport: the new page scrolls to the top.
  const active = phase !== "idle";
  useEffect(() => (active ? followViewport(frameRef.current) : undefined), [active]);

  // The new page has rendered behind the curtain: lift it.
  useLayoutEffect(() => {
    placeOverViewport(frameRef.current);
    if (!pending.current || pending.current !== pathname) return;
    pending.current = null;
    // Let the new page paint and the label read, then lift.
    later(() => {
      setPhase("revealing");
      later(() => setPhase("idle"), REVEAL_MS);
    }, Math.max(16, HOLD_MS - (performance.now() - coveredAt.current)));
  }, [pathname]);

  return (
    <div ref={frameRef} aria-hidden="true" className="curtain-frame" data-active={active || undefined}>
      <div className="curtain" data-phase={phase} data-theme="dark">
        <svg className="curtain-wave curtain-wave-top" viewBox="0 0 1440 40" preserveAspectRatio="none" focusable="false">
          <path d={WAVE_D} />
        </svg>
        <p className="display curtain-label">
          {label}
          <span className="text-lime">.</span>
        </p>
        <svg className="curtain-wave curtain-wave-bottom" viewBox="0 0 1440 40" preserveAspectRatio="none" focusable="false">
          <path d={WAVE_D} />
        </svg>
      </div>
    </div>
  );
}
