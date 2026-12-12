"use client";

/**
 * One place that registers GSAP and the plugins the site uses.
 * Every animation is set up inside gsap.matchMedia(MOTION_OK), so a visitor
 * who prefers reduced motion gets the finished state and no scroll pinning.
 */
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_REDUCED = "(prefers-reduced-motion: reduce)";

export { gsap, ScrollTrigger, SplitText, useGSAP };

/**
 * Run non-critical setup once the browser is idle (or after `timeout` ms at
 * the latest), so it does not block the first interaction. Returns a cancel
 * function for effect cleanup. Safari has no requestIdleCallback: it gets a
 * short timeout instead.
 */
export function whenIdle(fn: () => void, timeout = 1200): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 200);
  return () => window.clearTimeout(id);
}

/** Set once the visitor scrolls, swipes, presses a key or clicks: from then on, their position is theirs. */
let visitorMoved = false;
if (typeof window !== "undefined") {
  const mark = () => {
    visitorMoved = true;
    for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) window.removeEventListener(t, mark, true);
  };
  for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(t, mark, { capture: true, passive: true });
}

/**
 * A pinned section grows the page when it is set up (its pin spacer), after
 * the browser has already jumped to the URL's #anchor, so the anchor ends up
 * off screen. Call this once the pin exists: it jumps to the anchor again,
 * unless the visitor has already moved.
 */
export function realignToHash(): void {
  if (visitorMoved || !location.hash) return;
  let target: HTMLElement | null = null;
  try {
    target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return;
  }
  if (!target) return;
  ScrollTrigger.refresh();
  target.scrollIntoView({ block: "start", behavior: "instant" });
}
