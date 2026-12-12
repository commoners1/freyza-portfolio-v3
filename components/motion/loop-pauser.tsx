"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Illustrations whose parts loop forever (the t-* classes and the waving hand in app/globals.css). */
export const LOOPING = '[class*="t-"], .buddy-wave';

/**
 * Pauses the ambient illustration loops while their drawing is off-screen:
 * blinking, steam, notes, wheels and the rest only run where someone can see
 * them. Each looping SVG is watched; off
 * screen its looping animations are paused, and played again on screen.
 * New drawings (another page, a different pose) are picked up as they appear.
 */
export function LoopPauser() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Through the Web Animations API, never the markup: React owns these elements and
          // may not have hydrated them yet, so an added attribute would be a hydration mismatch.
          for (const anim of e.target.getAnimations({ subtree: true })) {
            if (anim.effect?.getTiming().iterations !== Infinity) continue;
            if (e.isIntersecting) anim.play();
            else anim.pause();
          }
        }
      },
      // A little early, so a loop is already running when it scrolls in.
      { rootMargin: "120px 0px" },
    );
    const watched = new WeakSet<Element>();
    const scan = () => {
      for (const svg of document.querySelectorAll("svg")) {
        if (watched.has(svg) || !svg.querySelector(LOOPING)) continue;
        watched.add(svg);
        io.observe(svg);
      }
    };
    scan();
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
    };
  }, [pathname]);

  return null;
}
